use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct MeInfo {
    pub user_id: String,
    pub display_name: String,
    pub roles: Vec<String>,
}
