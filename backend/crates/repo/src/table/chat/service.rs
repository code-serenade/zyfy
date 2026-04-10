use db_core::{DbContext, Repository, error::BizResult, impl_repository};
use sea_orm::ActiveValue::Set;
use sea_orm::{ColumnTrait, Condition};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::entity::{chat_conversations, chat_messages};

impl_repository!(
    ChatConversationsRepo,
    chat_conversations::Entity,
    chat_conversations::Model
);
impl_repository!(
    ChatMessagesRepo,
    chat_messages::Entity,
    chat_messages::Model
);

pub struct ChatService {
    conversation_repo: ChatConversationsRepo,
    message_repo: ChatMessagesRepo,
}

pub struct CreateConversationInput {
    pub course_id: Uuid,
    pub patient_id: Uuid,
    pub doctor_id: Uuid,
}

pub struct CreateMessageInput {
    pub conversation_id: Uuid,
    pub sender_user_id: Uuid,
    pub sender_role: String,
    pub message_type: String,
    pub content: Option<String>,
    pub attachment_url: Option<String>,
}

impl ChatService {
    pub fn new(db: DbContext) -> Self {
        Self {
            conversation_repo: ChatConversationsRepo::new(db.clone()),
            message_repo: ChatMessagesRepo::new(db),
        }
    }

    pub async fn find_by_course_participants(
        &self,
        course_id: Uuid,
        patient_id: Uuid,
        doctor_id: Uuid,
    ) -> BizResult<Option<chat_conversations::Model>> {
        let mut rows = self
            .conversation_repo
            .find_with_filter(
                Condition::all()
                    .add(chat_conversations::Column::CourseId.eq(course_id))
                    .add(chat_conversations::Column::PatientId.eq(patient_id))
                    .add(chat_conversations::Column::DoctorId.eq(doctor_id)),
            )
            .await?;
        Ok(rows.drain(..).next())
    }

    pub async fn create_conversation(
        &self,
        input: CreateConversationInput,
    ) -> BizResult<chat_conversations::Model> {
        let active = chat_conversations::ActiveModel {
            id: Set(Uuid::new_v4()),
            course_id: Set(input.course_id),
            patient_id: Set(input.patient_id),
            doctor_id: Set(input.doctor_id),
            status: Set("active".to_owned()),
            last_message_at: Set(None),
            created_at: Set(OffsetDateTime::now_utc()),
        };
        self.conversation_repo
            .insert(active)
            .await
            .map_err(Into::into)
    }

    pub async fn get_conversation(
        &self,
        conversation_id: Uuid,
    ) -> BizResult<Option<chat_conversations::Model>> {
        self.conversation_repo
            .find_by_id(conversation_id)
            .await
            .map_err(Into::into)
    }

    pub async fn list_by_patient_or_doctor(
        &self,
        patient_id: Option<Uuid>,
        doctor_id: Option<Uuid>,
    ) -> BizResult<Vec<chat_conversations::Model>> {
        let mut cond = Condition::any();
        if let Some(patient_id) = patient_id {
            cond = cond.add(chat_conversations::Column::PatientId.eq(patient_id));
        }
        if let Some(doctor_id) = doctor_id {
            cond = cond.add(chat_conversations::Column::DoctorId.eq(doctor_id));
        }
        if patient_id.is_none() && doctor_id.is_none() {
            return Ok(Vec::new());
        }

        self.conversation_repo
            .find_with_filter(cond)
            .await
            .map_err(Into::into)
    }

    pub async fn create_message(
        &self,
        input: CreateMessageInput,
    ) -> BizResult<chat_messages::Model> {
        let now = OffsetDateTime::now_utc();
        let active = chat_messages::ActiveModel {
            id: Set(Uuid::new_v4()),
            conversation_id: Set(input.conversation_id),
            sender_user_id: Set(input.sender_user_id),
            sender_role: Set(input.sender_role),
            message_type: Set(input.message_type),
            content: Set(input.content),
            attachment_url: Set(input.attachment_url),
            sent_at: Set(now),
            read_at: Set(None),
        };
        let created = self.message_repo.insert(active).await?;

        if let Some(conversation) = self
            .conversation_repo
            .find_by_id(input.conversation_id)
            .await?
        {
            let mut convo_active: chat_conversations::ActiveModel = conversation.into();
            convo_active.last_message_at = Set(Some(now));
            let _ = self.conversation_repo.update(convo_active).await?;
        }

        Ok(created)
    }

    pub async fn list_messages(
        &self,
        conversation_id: Uuid,
        cursor: Option<OffsetDateTime>,
        page_size: i64,
    ) -> BizResult<Vec<chat_messages::Model>> {
        let mut cond =
            Condition::all().add(chat_messages::Column::ConversationId.eq(conversation_id));
        if let Some(cursor) = cursor {
            cond = cond.add(chat_messages::Column::SentAt.lt(cursor));
        }

        let mut rows = self.message_repo.find_with_filter(cond).await?;
        rows.sort_by_key(|m| m.sent_at);
        rows.reverse();
        rows.truncate(page_size as usize);
        rows.reverse();
        Ok(rows)
    }

    pub async fn mark_message_read(
        &self,
        message_id: Uuid,
    ) -> BizResult<Option<chat_messages::Model>> {
        let Some(model) = self.message_repo.find_by_id(message_id).await? else {
            return Ok(None);
        };
        if model.read_at.is_some() {
            return Ok(Some(model));
        }

        let mut active: chat_messages::ActiveModel = model.into();
        active.read_at = Set(Some(OffsetDateTime::now_utc()));
        let updated = self.message_repo.update(active).await?;
        Ok(Some(updated))
    }

    pub async fn get_message(&self, message_id: Uuid) -> BizResult<Option<chat_messages::Model>> {
        self.message_repo
            .find_by_id(message_id)
            .await
            .map_err(Into::into)
    }
}
