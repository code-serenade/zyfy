use db_core::{DbContext, error::BizError};
use repo::table::{
    chat::ChatService, course::CourseService, doctor::DoctorService, user::UserService,
};
use uuid::Uuid;

use crate::dto::chat::{
    ConversationItem, CreateConversationRequest, MarkMessageReadRequest, MessageItem,
    SendMessageRequest,
};

pub struct ChatApi {
    chat_svc: ChatService,
    course_svc: CourseService,
    doctor_svc: DoctorService,
    user_svc: UserService,
}

impl ChatApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            chat_svc: ChatService::new(db.clone()),
            course_svc: CourseService::new(db.clone()),
            doctor_svc: DoctorService::new(db.clone()),
            user_svc: UserService::new(db),
        }
    }

    pub async fn list_conversations(
        &self,
        auth_user_id: &str,
    ) -> Result<Vec<ConversationItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let patient = self.user_svc.ensure_patient_profile(user.id).await.ok();
        let doctor = self.doctor_svc.get_by_user_id(user.id).await?;

        let rows = self
            .chat_svc
            .list_by_patient_or_doctor(patient.as_ref().map(|p| p.id), doctor.map(|d| d.id))
            .await?;

        Ok(rows
            .into_iter()
            .map(|c| ConversationItem {
                conversation_id: c.id.to_string(),
                course_id: c.course_id.to_string(),
                patient_id: c.patient_id.to_string(),
                doctor_id: c.doctor_id.to_string(),
                status: c.status,
                last_message_at: c.last_message_at.map(|t| t.to_string()),
                created_at: c.created_at.to_string(),
            })
            .collect())
    }

    pub async fn create_conversation(
        &self,
        req: CreateConversationRequest,
    ) -> Result<ConversationItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;

        let course_id = Uuid::parse_str(&req.course_id)
            .map_err(|e| BizError::new(4001, format!("invalid course_id: {e}")))?;
        let patient_id = Uuid::parse_str(&req.patient_id)
            .map_err(|e| BizError::new(4001, format!("invalid patient_id: {e}")))?;
        let doctor_id = Uuid::parse_str(&req.doctor_id)
            .map_err(|e| BizError::new(4001, format!("invalid doctor_id: {e}")))?;

        let course = self
            .course_svc
            .get_by_id(course_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "course not found".to_owned()))?;

        if course.patient_id != patient_id || course.primary_doctor_id != doctor_id {
            return Err(BizError::new(
                4091,
                "course does not match patient_id/doctor_id".to_owned(),
            ));
        }

        let patient = self
            .user_svc
            .find_patient_profile_by_id(patient_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "patient not found".to_owned()))?;

        let doctor = self
            .doctor_svc
            .get_doctor(doctor_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "doctor not found".to_owned()))?;

        if user.id != patient.user_id && user.id != doctor.user_id {
            let roles = self.user_svc.list_roles(user.id).await?;
            if !roles.iter().any(|r| r == "admin") {
                return Err(BizError::new(
                    4031,
                    "no permission to create conversation".to_owned(),
                ));
            }
        }

        let existing = self
            .chat_svc
            .find_by_course_participants(course_id, patient_id, doctor_id)
            .await?;

        let convo = match existing {
            Some(c) => c,
            None => {
                self.chat_svc
                    .create_conversation(repo::table::chat::CreateConversationInput {
                        course_id,
                        patient_id,
                        doctor_id,
                    })
                    .await?
            }
        };

        Ok(ConversationItem {
            conversation_id: convo.id.to_string(),
            course_id: convo.course_id.to_string(),
            patient_id: convo.patient_id.to_string(),
            doctor_id: convo.doctor_id.to_string(),
            status: convo.status,
            last_message_at: convo.last_message_at.map(|t| t.to_string()),
            created_at: convo.created_at.to_string(),
        })
    }

    pub async fn list_messages(
        &self,
        auth_user_id: &str,
        conversation_id: &str,
        cursor: Option<&str>,
        page_size: Option<usize>,
    ) -> Result<Vec<MessageItem>, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let conversation_id = Uuid::parse_str(conversation_id)
            .map_err(|e| BizError::new(4001, format!("invalid conversation_id: {e}")))?;

        let convo = self
            .chat_svc
            .get_conversation(conversation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "conversation not found".to_owned()))?;

        self.ensure_conversation_access(user.id, &convo).await?;

        let cursor = match cursor {
            Some(c) => Some(
                time::OffsetDateTime::parse(c, &time::format_description::well_known::Rfc3339)
                    .map_err(|e| BizError::new(4001, format!("invalid cursor: {e}")))?,
            ),
            None => None,
        };

        let rows = self
            .chat_svc
            .list_messages(conversation_id, cursor, page_size.unwrap_or(50) as i64)
            .await?;

        Ok(rows.into_iter().map(to_message).collect())
    }

    pub async fn send_message(
        &self,
        conversation_id: &str,
        req: SendMessageRequest,
    ) -> Result<MessageItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let conversation_id = Uuid::parse_str(conversation_id)
            .map_err(|e| BizError::new(4001, format!("invalid conversation_id: {e}")))?;

        let convo = self
            .chat_svc
            .get_conversation(conversation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "conversation not found".to_owned()))?;

        self.ensure_conversation_access(user.id, &convo).await?;

        if req.content.as_deref().unwrap_or_default().trim().is_empty()
            && req
                .attachment_url
                .as_deref()
                .unwrap_or_default()
                .trim()
                .is_empty()
        {
            return Err(BizError::new(
                4001,
                "content or attachment_url is required".to_owned(),
            ));
        }

        let sender_role = if let Some(patient) = self
            .user_svc
            .find_patient_profile_by_id(convo.patient_id)
            .await?
        {
            if patient.user_id == user.id {
                "patient"
            } else if let Some(doctor) = self.doctor_svc.get_doctor(convo.doctor_id).await? {
                if doctor.user_id == user.id {
                    "doctor"
                } else {
                    "system"
                }
            } else {
                "system"
            }
        } else {
            "system"
        };

        let created = self
            .chat_svc
            .create_message(repo::table::chat::CreateMessageInput {
                conversation_id,
                sender_user_id: user.id,
                sender_role: sender_role.to_owned(),
                message_type: req.message_type,
                content: req.content,
                attachment_url: req.attachment_url,
            })
            .await?;

        Ok(to_message(created))
    }

    pub async fn mark_message_read(
        &self,
        message_id: &str,
        req: MarkMessageReadRequest,
    ) -> Result<MessageItem, BizError> {
        let user = self.user_svc.ensure_user(&req.auth_user_id).await?;
        let message_id = Uuid::parse_str(message_id)
            .map_err(|e| BizError::new(4001, format!("invalid message_id: {e}")))?;

        let msg = self
            .chat_svc
            .get_message(message_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "message not found".to_owned()))?;

        let convo = self
            .chat_svc
            .get_conversation(msg.conversation_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "conversation not found".to_owned()))?;

        self.ensure_conversation_access(user.id, &convo).await?;

        let updated = self
            .chat_svc
            .mark_message_read(message_id)
            .await?
            .ok_or_else(|| BizError::new(4041, "message not found".to_owned()))?;

        Ok(to_message(updated))
    }

    async fn ensure_conversation_access(
        &self,
        user_id: Uuid,
        convo: &repo::entity::chat_conversations::Model,
    ) -> Result<(), BizError> {
        let roles = self.user_svc.list_roles(user_id).await?;
        if roles.iter().any(|r| r == "admin") {
            return Ok(());
        }

        if let Some(patient) = self
            .user_svc
            .find_patient_profile_by_id(convo.patient_id)
            .await?
        {
            if patient.user_id == user_id {
                return Ok(());
            }
        }
        if let Some(doctor) = self.doctor_svc.get_doctor(convo.doctor_id).await? {
            if doctor.user_id == user_id {
                return Ok(());
            }
        }

        Err(BizError::new(
            4031,
            "no permission to access this conversation".to_owned(),
        ))
    }
}

fn to_message(m: repo::entity::chat_messages::Model) -> MessageItem {
    MessageItem {
        message_id: m.id.to_string(),
        conversation_id: m.conversation_id.to_string(),
        sender_user_id: m.sender_user_id.to_string(),
        sender_role: m.sender_role,
        message_type: m.message_type,
        content: m.content,
        attachment_url: m.attachment_url,
        sent_at: m.sent_at.to_string(),
        read_at: m.read_at.map(|t| t.to_string()),
    }
}
