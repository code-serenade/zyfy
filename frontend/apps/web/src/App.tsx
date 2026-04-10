import { useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { RouterProvider, createBrowserRouter, Navigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { loginSuccess, logout } from "@/store/authSlice"
import type { RootState } from "@/store"
import { publicRoutes } from "@/routes/publicRoutes"
import { protectedRoutes } from "@/routes/protectedRoutes"
import PageLoading from "@/components/system/PageLoading"
import { ToastProvider } from "@workspace/ui-components/stable/toast"
import { meApi } from "./api"
import { toRequestError } from "@workspace/services/errors/request-error"
import {
  clearCachedAuthUser,
  getCachedAuthUser,
  setCachedAuthUser,
} from "@/utils/sessionCache"

export default function App() {
  const isLogin = useSelector((state: RootState) => state.auth.isLogin)
  const dispatch = useDispatch()
  const token = localStorage.getItem("token")
  const cachedUser = useMemo(() => getCachedAuthUser(), [])
  const hasCachedSession = Boolean(token && cachedUser)
  const authed = isLogin || hasCachedSession

  const restoreQuery = useQuery({
    queryKey: ["auth", "restore", token],
    enabled: Boolean(token),
    retry: false,
    queryFn: async () => meApi(),
  })

  useEffect(() => {
    if (!token || !cachedUser || isLogin) return
    dispatch(loginSuccess({ token, user: cachedUser }))
  }, [cachedUser, dispatch, isLogin, token])

  useEffect(() => {
    if (!token || !restoreQuery.data) return
    setCachedAuthUser(restoreQuery.data)
    dispatch(loginSuccess({ token, user: restoreQuery.data }))
  }, [dispatch, restoreQuery.data, token])

  useEffect(() => {
    if (!restoreQuery.isError) return
    console.warn(
      "🔁 Failed to restore session:",
      toRequestError(restoreQuery.error)
    )
    clearCachedAuthUser()
    localStorage.removeItem("token")
    localStorage.removeItem("refreshToken")
    dispatch(logout())
  }, [dispatch, restoreQuery.error, restoreQuery.isError])

  const isRestored = hasCachedSession || !token || restoreQuery.status !== "pending"

  const router = useMemo(() => {
    if (!isRestored) return null

    return createBrowserRouter([
      authed ? protectedRoutes : publicRoutes,
      {
        path: "*",
        element: <Navigate to={authed ? "/" : "/login"} replace />,
      },
    ])
  }, [authed, isRestored])

  if (!router) return <PageLoading fullscreen />

  return (
    <>
      <RouterProvider router={router} />
      <ToastProvider position="top-center" />
    </>
  )
}
