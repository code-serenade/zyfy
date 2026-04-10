import { Suspense, type ReactNode } from "react"
import type { RouteObject } from "react-router"
import { Navigate } from "react-router"
import AuthLayout from "@/layouts/AuthLayout"
import PageLoading from "@/components/system/PageLoading"
import RouteErrorBoundary from "@/components/system/RouteErrorBoundary"
import { LoginPage, RegisterPage } from "@/routes/lazy/publicPages"

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageLoading />}>{node}</Suspense>
}

export const publicRoutes: RouteObject = {
  path: "/",
  element: <AuthLayout />,
  errorElement: <RouteErrorBoundary />,
  children: [
    {
      index: true,
      element: <Navigate to="/login" replace />,
    },
    {
      path: "login",
      element: withSuspense(<LoginPage />),
    },
    {
      path: "register",
      element: withSuspense(<RegisterPage />),
    },
    {
      path: "chuancheng/pages/auth/login",
      element: withSuspense(<LoginPage />),
    },
    {
      path: "chuancheng/pages/auth/register",
      element: withSuspense(<RegisterPage />),
    },
    {
      path: "huanzhe/login",
      element: withSuspense(<LoginPage />),
    },
    {
      path: "huanzhe/registration",
      element: withSuspense(<RegisterPage />),
    },
    {
      path: "yisheng/login",
      element: withSuspense(<LoginPage />),
    },
    {
      path: "guanli/admin-login",
      element: withSuspense(<LoginPage />),
    },
  ],
}

