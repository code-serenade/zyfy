use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct CreateConversationRequest {
    pub auth_user_id: String,
    pub course_id: String,
    pub patient_id: String,
    pub doctor_id: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SendMessageRequest {
    pub auth_user_id: String,
    pub message_type: String,
    pub content: Option<String>,
    pub attachment_url: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct MarkMessageReadRequest {
    pub auth_user_id: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct ConversationItem {
    pub conversation_id: String,
    pub course_id: String,
    pub patient_id: String,
    pub doctor_id: String,
    pub status: String,
    pub last_message_at: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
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
