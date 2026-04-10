pub use sea_orm_migration::prelude::*;

mod m0001_create_core_tables;
mod m0002_add_consultation_assets_and_reports;
mod m0003_add_medication_and_delivery;
mod m0004_add_chat;
mod m0005_add_admin_learning_points;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m0001_create_core_tables::Migration),
            Box::new(m0002_add_consultation_assets_and_reports::Migration),
            Box::new(m0003_add_medication_and_delivery::Migration),
            Box::new(m0004_add_chat::Migration),
            Box::new(m0005_add_admin_learning_points::Migration),
        ]
    }
}
