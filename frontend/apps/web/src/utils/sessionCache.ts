import type { UserInfo } from "@/models/userModel"

const AUTH_USER_CACHE_KEY = "zyfy_auth_user_cache"

export function getCachedAuthUser(): UserInfo | null {
  const raw = localStorage.getItem(AUTH_USER_CACHE_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as UserInfo
    if (!parsed || typeof parsed !== "object") return null
    if (typeof parsed.id !== "string") return null
    if (typeof parsed.name !== "string") return null
    if (typeof parsed.email !== "string") return null
    if (typeof parsed.avatar !== "string") return null
    return parsed
  } catch {
    return null
  }
}

export function setCachedAuthUser(user: UserInfo): void {
  localStorage.setItem(AUTH_USER_CACHE_KEY, JSON.stringify(user))
}

export function clearCachedAuthUser(): void {
  localStorage.removeItem(AUTH_USER_CACHE_KEY)
}
