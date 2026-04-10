export type PatientWorkflowContext = {
  appointmentId?: string
  doctorId?: string
  courseId?: string
  conversationId?: string
  prescriptionId?: string
  deliveryOrderId?: string
}

const KEY = "zyfy_patient_workflow_context"

export function getPatientWorkflowContext(): PatientWorkflowContext {
  if (typeof window === "undefined") return {}

  const raw = localStorage.getItem(KEY)
  if (!raw) return {}

  try {
    const parsed = JSON.parse(raw) as PatientWorkflowContext
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

export function setPatientWorkflowContext(patch: PatientWorkflowContext): PatientWorkflowContext {
  const next: PatientWorkflowContext = {
    ...getPatientWorkflowContext(),
    ...patch,
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  return next
}

export function clearPatientWorkflowContext(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(KEY)
  }
}
