import HuanzhePrescriptionsVariantBase from "@/pages/protected/patient/HuanzhePrescriptionsVariantBase"

export default function HuanzheMyPrescriptionsByCoursePage() {
  return <HuanzhePrescriptionsVariantBase config={{ title: "病程处方归档", initialFilter: "issued" }} />
}
