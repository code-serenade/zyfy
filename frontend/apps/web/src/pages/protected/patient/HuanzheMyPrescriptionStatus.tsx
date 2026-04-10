import HuanzhePrescriptionsVariantBase from "@/pages/protected/patient/HuanzhePrescriptionsVariantBase"

export default function HuanzheMyPrescriptionStatusPage() {
  return <HuanzhePrescriptionsVariantBase config={{ title: "我的处方状态", initialFilter: "draft" }} />
}
