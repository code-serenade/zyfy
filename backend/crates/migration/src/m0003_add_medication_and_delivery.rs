use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(MedicationPlans::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MedicationPlans::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(MedicationPlans::PrescriptionId)
                            .uuid()
                            .not_null()
                            .unique_key(),
                    )
                    .col(ColumnDef::new(MedicationPlans::StartDate).date().null())
                    .col(ColumnDef::new(MedicationPlans::EndDate).date().null())
                    .col(ColumnDef::new(MedicationPlans::TotalDoses).integer().null())
                    .col(
                        ColumnDef::new(MedicationPlans::ReminderScheme)
                            .json_binary()
                            .null(),
                    )
                    .col(
                        ColumnDef::new(MedicationPlans::Status)
                            .string_len(20)
                            .not_null()
                            .default("active"),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_medication_plans_prescription_id")
                            .from(MedicationPlans::Table, MedicationPlans::PrescriptionId)
                            .to(Prescriptions::Table, Prescriptions::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(MedicationLogs::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MedicationLogs::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MedicationLogs::PlanId).uuid().not_null())
                    .col(ColumnDef::new(MedicationLogs::PatientId).uuid().not_null())
                    .col(
                        ColumnDef::new(MedicationLogs::TakenAt)
                            .timestamp_with_time_zone()
                            .null(),
                    )
                    .col(
                        ColumnDef::new(MedicationLogs::Status)
                            .string_len(20)
                            .not_null()
                            .default("pending"),
                    )
                    .col(ColumnDef::new(MedicationLogs::Feedback).text().null())
                    .col(
                        ColumnDef::new(MedicationLogs::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_medication_logs_plan_id")
                            .from(MedicationLogs::Table, MedicationLogs::PlanId)
                            .to(MedicationPlans::Table, MedicationPlans::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_medication_logs_patient_id")
                            .from(MedicationLogs::Table, MedicationLogs::PatientId)
                            .to(PatientProfiles::Table, PatientProfiles::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_medication_logs_plan_id")
                    .table(MedicationLogs::Table)
                    .col(MedicationLogs::PlanId)
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(DeliveryOrders::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(DeliveryOrders::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::OrderNo)
                            .string_len(32)
                            .not_null()
                            .unique_key(),
                    )
                    .col(ColumnDef::new(DeliveryOrders::PrescriptionId).uuid().null())
                    .col(ColumnDef::new(DeliveryOrders::PatientId).uuid().not_null())
                    .col(
                        ColumnDef::new(DeliveryOrders::OrderType)
                            .string_len(20)
                            .not_null()
                            .default("pharmacy"),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::Status)
                            .string_len(20)
                            .not_null()
                            .default("pending"),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::ShippingAddress)
                            .text()
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::ReceiverName)
                            .string_len(64)
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::ReceiverPhone)
                            .string_len(32)
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::Courier)
                            .string_len(64)
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::TrackingNo)
                            .string_len(64)
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::EstimatedDeliveryDate)
                            .date()
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::ActualDeliveryAt)
                            .timestamp_with_time_zone()
                            .null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrders::UpdatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_delivery_orders_prescription_id")
                            .from(DeliveryOrders::Table, DeliveryOrders::PrescriptionId)
                            .to(Prescriptions::Table, Prescriptions::Id)
                            .on_delete(ForeignKeyAction::SetNull),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_delivery_orders_patient_id")
                            .from(DeliveryOrders::Table, DeliveryOrders::PatientId)
                            .to(PatientProfiles::Table, PatientProfiles::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(DeliveryOrderEvents::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(DeliveryOrderEvents::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrderEvents::OrderId)
                            .uuid()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrderEvents::EventStatus)
                            .string_len(20)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(DeliveryOrderEvents::EventTime)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(ColumnDef::new(DeliveryOrderEvents::Note).text().null())
                    .col(
                        ColumnDef::new(DeliveryOrderEvents::OperatorUserId)
                            .uuid()
                            .null(),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_delivery_order_events_order_id")
                            .from(DeliveryOrderEvents::Table, DeliveryOrderEvents::OrderId)
                            .to(DeliveryOrders::Table, DeliveryOrders::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_delivery_order_events_operator_user_id")
                            .from(
                                DeliveryOrderEvents::Table,
                                DeliveryOrderEvents::OperatorUserId,
                            )
                            .to(Users::Table, Users::Id)
                            .on_delete(ForeignKeyAction::SetNull),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(
                Table::drop()
                    .table(DeliveryOrderEvents::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;
        manager
            .drop_table(
                Table::drop()
                    .table(DeliveryOrders::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;
        manager
            .drop_table(
                Table::drop()
                    .table(MedicationLogs::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;
        manager
            .drop_table(
                Table::drop()
                    .table(MedicationPlans::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum Prescriptions {
    Table,
    Id,
}

#[derive(DeriveIden)]
enum PatientProfiles {
    Table,
    Id,
}

#[derive(DeriveIden)]
enum Users {
    Table,
    Id,
}

#[derive(DeriveIden)]
enum MedicationPlans {
    Table,
    Id,
    PrescriptionId,
    StartDate,
    EndDate,
    TotalDoses,
    ReminderScheme,
    Status,
}

#[derive(DeriveIden)]
enum MedicationLogs {
    Table,
    Id,
    PlanId,
    PatientId,
    TakenAt,
    Status,
    Feedback,
    CreatedAt,
}

#[derive(DeriveIden)]
enum DeliveryOrders {
    Table,
    Id,
    OrderNo,
    PrescriptionId,
    PatientId,
    OrderType,
    Status,
    ShippingAddress,
    ReceiverName,
    ReceiverPhone,
    Courier,
    TrackingNo,
    EstimatedDeliveryDate,
    ActualDeliveryAt,
    CreatedAt,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum DeliveryOrderEvents {
    Table,
    Id,
    OrderId,
    EventStatus,
    EventTime,
    Note,
    OperatorUserId,
}
