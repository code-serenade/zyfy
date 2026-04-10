use axum::{Json, extract::Path, extract::Query};
use toolcraft_axum_kit::{IntoCommonResponse, ResponseResult};
use validator::Validate;

use crate::{
    dto::v1_chat::{
        ConversationItem, ConversationListQuery, CreateConversationRequest, MarkMessageReadRequest,
        MessageItem, MessageListQuery, SendMessageRequest,
    },
    error::{Error, from_biz_error},
    statics::db_manager::get_default_ctx,
};

#[utoipa::path(
    get,
    path = "/v1/chat/conversations",
    tag = "v1",
    params(ConversationListQuery),
    responses((status = 200, body = Vec<ConversationItem>))
)]
pub async fn list_conversations(
    Query(query): Query<ConversationListQuery>,
) -> ResponseResult<Vec<ConversationItem>> {
    let api = service::api::chat_api::ChatApi::new(get_default_ctx());
    let rows = api
        .list_conversations(&query.auth_user_id)
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|r| ConversationItem {
            conversation_id: r.conversation_id,
            course_id: r.course_id,
            patient_id: r.patient_id,
            doctor_id: r.doctor_id,
            status: r.status,
            last_message_at: r.last_message_at,
            created_at: r.created_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    post,
    path = "/v1/chat/conversations",
    tag = "v1",
    request_body = CreateConversationRequest,
    responses((status = 200, body = ConversationItem))
)]
pub async fn create_conversation(
    Json(req): Json<CreateConversationRequest>,
) -> ResponseResult<ConversationItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::chat_api::ChatApi::new(get_default_ctx());
    let row = api
        .create_conversation(service::dto::chat::CreateConversationRequest {
            auth_user_id: req.auth_user_id,
            course_id: req.course_id,
            patient_id: req.patient_id,
            doctor_id: req.doctor_id,
        })
        .await
        .map_err(from_biz_error)?;

    Ok(ConversationItem {
        conversation_id: row.conversation_id,
        course_id: row.course_id,
        patient_id: row.patient_id,
        doctor_id: row.doctor_id,
        status: row.status,
        last_message_at: row.last_message_at,
        created_at: row.created_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    get,
    path = "/v1/chat/conversations/{conversation_id}/messages",
    tag = "v1",
    params(("conversation_id" = String, Path, description = "conversation uuid"), MessageListQuery),
    responses((status = 200, body = Vec<MessageItem>))
)]
pub async fn list_messages(
    Path(conversation_id): Path<String>,
    Query(query): Query<MessageListQuery>,
) -> ResponseResult<Vec<MessageItem>> {
    let api = service::api::chat_api::ChatApi::new(get_default_ctx());
    let rows = api
        .list_messages(
            &query.auth_user_id,
            &conversation_id,
            query.cursor.as_deref(),
            query.page_size,
        )
        .await
        .map_err(from_biz_error)?;

    Ok(rows
        .into_iter()
        .map(|m| MessageItem {
            message_id: m.message_id,
            conversation_id: m.conversation_id,
            sender_user_id: m.sender_user_id,
            sender_role: m.sender_role,
            message_type: m.message_type,
            content: m.content,
            attachment_url: m.attachment_url,
            sent_at: m.sent_at,
            read_at: m.read_at,
        })
        .collect::<Vec<_>>()
        .into_common_response()
        .to_json())
}

#[utoipa::path(
    post,
    path = "/v1/chat/conversations/{conversation_id}/messages",
    tag = "v1",
    request_body = SendMessageRequest,
    params(("conversation_id" = String, Path, description = "conversation uuid")),
    responses((status = 200, body = MessageItem))
)]
pub async fn send_message(
    Path(conversation_id): Path<String>,
    Json(req): Json<SendMessageRequest>,
) -> ResponseResult<MessageItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::chat_api::ChatApi::new(get_default_ctx());
    let row = api
        .send_message(
            &conversation_id,
            service::dto::chat::SendMessageRequest {
                auth_user_id: req.auth_user_id,
                message_type: req.message_type,
                content: req.content,
                attachment_url: req.attachment_url,
            },
        )
        .await
        .map_err(from_biz_error)?;

    Ok(MessageItem {
        message_id: row.message_id,
        conversation_id: row.conversation_id,
        sender_user_id: row.sender_user_id,
        sender_role: row.sender_role,
        message_type: row.message_type,
        content: row.content,
        attachment_url: row.attachment_url,
        sent_at: row.sent_at,
        read_at: row.read_at,
    }
    .into_common_response()
    .to_json())
}

#[utoipa::path(
    post,
    path = "/v1/chat/messages/{message_id}/read",
    tag = "v1",
    request_body = MarkMessageReadRequest,
    params(("message_id" = String, Path, description = "message uuid")),
    responses((status = 200, body = MessageItem))
)]
pub async fn mark_message_read(
    Path(message_id): Path<String>,
    Json(req): Json<MarkMessageReadRequest>,
) -> ResponseResult<MessageItem> {
    req.validate().map_err(Error::from)?;

    let api = service::api::chat_api::ChatApi::new(get_default_ctx());
    let row = api
        .mark_message_read(
            &message_id,
            service::dto::chat::MarkMessageReadRequest {
                auth_user_id: req.auth_user_id,
            },
        )
        .await
        .map_err(from_biz_error)?;

    Ok(MessageItem {
        message_id: row.message_id,
        conversation_id: row.conversation_id,
        sender_user_id: row.sender_user_id,
        sender_role: row.sender_role,
        message_type: row.message_type,
        content: row.content,
        attachment_url: row.attachment_url,
        sent_at: row.sent_at,
        read_at: row.read_at,
    }
    .into_common_response()
    .to_json())
}
