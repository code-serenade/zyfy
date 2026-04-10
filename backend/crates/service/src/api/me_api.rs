use db_core::{DbContext, error::BizError};

use repo::table::user::UserService;

use crate::dto::me::MeInfo;

pub struct MeApi {
    user_svc: UserService,
}

impl MeApi {
    pub fn new(db: DbContext) -> Self {
        Self {
            user_svc: UserService::new(db),
        }
    }

    pub async fn get_me(&self, auth_user_id: &str) -> Result<MeInfo, BizError> {
        let user = self.user_svc.ensure_user(auth_user_id).await?;
        let roles = self.user_svc.list_roles(user.id).await?;

        Ok(MeInfo {
            user_id: user.auth_user_id,
            display_name: user.display_name,
            roles,
        })
    }
}
