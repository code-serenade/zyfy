export const AUTH_USER_ID_STORAGE_KEY = "zyfy_auth_user_id"

function getRoleDefaultAuthUserId(): string {
  if (typeof window === "undefined") return "patient-001"

  const pathname = window.location.pathname
  if (pathname.startsWith("/guanli")) return "admin-001"
  if (pathname.startsWith("/yisheng")) return "doctor-001"
  if (pathname.startsWith("/huanzhe")) return "patient-001"

  return "patient-001"
}

export function getAuthUserId(): string {
  const v = localStorage.getItem(AUTH_USER_ID_STORAGE_KEY)
  if (v && v.trim()) return v.trim()
  return getRoleDefaultAuthUserId()
}

export function setAuthUserId(v: string): void {
  localStorage.setItem(AUTH_USER_ID_STORAGE_KEY, v.trim())
}
