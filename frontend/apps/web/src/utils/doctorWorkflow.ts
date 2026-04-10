export type DoctorWorkflowContext = {
  appointmentId?: string
  patientId?: string
  courseId?: string
  consultationId?: string
}

const KEY = "zyfy_doctor_workflow_context"

export function getDoctorWorkflowContext(): DoctorWorkflowContext {
  if (typeof window === "undefined") return {}

  const raw = localStorage.getItem(KEY)
  if (!raw) return {}

  try {
    const parsed = JSON.parse(raw) as DoctorWorkflowContext
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

export function setDoctorWorkflowContext(patch: DoctorWorkflowContext): DoctorWorkflowContext {
  const next: DoctorWorkflowContext = {
    ...getDoctorWorkflowContext(),
    ...patch,
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  return next
}

export function clearDoctorWorkflowContext(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(KEY)
  }
}
