use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(TongueExamImages::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(TongueExamImages::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(TongueExamImages::ConsultationId)
                            .uuid()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(TongueExamImages::UploadedByUserId)
                            .uuid()
                            .not_null(),
                    )
                    .col(ColumnDef::new(TongueExamImages::ImageUrl).text().not_null())
                    .col(
                        ColumnDef::new(TongueExamImages::ShotPart)
                            .string_len(32)
                            .null(),
                    )
                    .col(
                        ColumnDef::new(TongueExamImages::AiAnalysis)
                            .json_binary()
                            .null(),
                    )
                    .col(
                        ColumnDef::new(TongueExamImages::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_tongue_exam_images_consultation_id")
                            .from(TongueExamImages::Table, TongueExamImages::ConsultationId)
                            .to(Consultations::Table, Consultations::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_tongue_exam_images_uploaded_by_user_id")
                            .from(TongueExamImages::Table, TongueExamImages::UploadedByUserId)
                            .to(Users::Table, Users::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_tongue_exam_images_consultation_id")
                    .table(TongueExamImages::Table)
                    .col(TongueExamImages::ConsultationId)
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(WellPointMeasurements::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(WellPointMeasurements::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::ConsultationId)
                            .uuid()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::PatientId)
                            .uuid()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::MeridianCode)
                            .string_len(32)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::PointName)
                            .string_len(64)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::Side)
                            .string_len(8)
                            .null(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::Score)
                            .double()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(WellPointMeasurements::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_well_point_measurements_consultation_id")
                            .from(
                                WellPointMeasurements::Table,
                                WellPointMeasurements::ConsultationId,
                            )
                            .to(Consultations::Table, Consultations::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_well_point_measurements_patient_id")
                            .from(
                                WellPointMeasurements::Table,
                                WellPointMeasurements::PatientId,
                            )
                            .to(PatientProfiles::Table, PatientProfiles::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_well_point_measurements_consultation_id")
                    .table(WellPointMeasurements::Table)
                    .col(WellPointMeasurements::ConsultationId)
                    .to_owned(),
            )
            .await?;

        manager
            .create_table(
                Table::create()
                    .table(PatientReports::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(PatientReports::Id)
                            .uuid()
                            .not_null()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(PatientReports::CourseId).uuid().not_null())
                    .col(ColumnDef::new(PatientReports::ConsultationId).uuid().null())
                    .col(
                        ColumnDef::new(PatientReports::UploadedByUserId)
                            .uuid()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(PatientReports::ReportType)
                            .string_len(30)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(PatientReports::Title)
                            .string_len(128)
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(PatientReports::ContentJson)
                            .json_binary()
                            .null(),
                    )
                    .col(ColumnDef::new(PatientReports::AttachmentUrl).text().null())
                    .col(
                        ColumnDef::new(PatientReports::ReportTime)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(PatientReports::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(PatientReports::UpdatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_patient_reports_course_id")
                            .from(PatientReports::Table, PatientReports::CourseId)
                            .to(MedicalCourses::Table, MedicalCourses::Id)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_patient_reports_consultation_id")
                            .from(PatientReports::Table, PatientReports::ConsultationId)
                            .to(Consultations::Table, Consultations::Id)
                            .on_delete(ForeignKeyAction::SetNull),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_patient_reports_uploaded_by_user_id")
                            .from(PatientReports::Table, PatientReports::UploadedByUserId)
                            .to(Users::Table, Users::Id)
                            .on_delete(ForeignKeyAction::Restrict),
                    )
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .name("idx_patient_reports_course_id")
                    .table(PatientReports::Table)
                    .col(PatientReports::CourseId)
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(
                Table::drop()
                    .table(PatientReports::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;

        manager
            .drop_table(
                Table::drop()
                    .table(WellPointMeasurements::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;

        manager
            .drop_table(
                Table::drop()
                    .table(TongueExamImages::Table)
                    .if_exists()
                    .cascade()
                    .to_owned(),
            )
            .await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum Consultations {
    Table,
    Id,
}

#[derive(DeriveIden)]
enum MedicalCourses {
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
enum TongueExamImages {
    Table,
    Id,
    ConsultationId,
    UploadedByUserId,
    ImageUrl,
    ShotPart,
    AiAnalysis,
    CreatedAt,
}

#[derive(DeriveIden)]
enum WellPointMeasurements {
    Table,
    Id,
    ConsultationId,
    PatientId,
    MeridianCode,
    PointName,
    Side,
    Score,
    CreatedAt,
}

#[derive(DeriveIden)]
enum PatientReports {
    Table,
    Id,
    CourseId,
    ConsultationId,
    UploadedByUserId,
    ReportType,
    Title,
    ContentJson,
    AttachmentUrl,
    ReportTime,
    CreatedAt,
    UpdatedAt,
}
