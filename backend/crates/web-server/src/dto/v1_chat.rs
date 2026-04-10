use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use validator::Validate;

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct ConversationListQuery {
    pub auth_user_id: String,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct CreateConversationRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub course_id: String,
    #[validate(length(min = 1))]
    pub patient_id: String,
    #[validate(length(min = 1))]
    pub doctor_id: String,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct MessageListQuery {
    pub auth_user_id: String,
    pub cursor: Option<String>,
    pub page_size: Option<usize>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct SendMessageRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
    #[validate(length(min = 1))]
    pub message_type: String,
    pub content: Option<String>,
    pub attachment_url: Option<String>,
}

#[derive(Debug, Deserialize, Validate, ToSchema)]
pub struct MarkMessageReadRequest {
    #[validate(length(min = 1))]
    pub auth_user_id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ConversationItem {
    pub conversation_id: String,
    pub course_id: String,
    pub patient_id: String,
    pub doctor_id: String,
    pub status: String,
    pub last_message_at: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct MessageItem {
    pub message_id: String,
    pub conversation_id: String,
    pub sender_user_id: String,
    pub sender_role: String,
    pub message_type: String,
    pub content: Option<String>,
    pub attachment_url: Option<String>,
    pub sent_at: String,
    pub read_at: Option<String>,
}
