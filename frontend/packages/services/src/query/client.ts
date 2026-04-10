import { QueryClient } from "@tanstack/react-query"
import { RequestError } from "../errors/request-error"

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false
  if (!(error instanceof RequestError)) return true
  if (error.kind !== "api") return true
  if (typeof error.status !== "number") return false
  return error.status >= 500
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60_000,
      gcTime: 15 * 60_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
      placeholderData: (previousData: unknown) => previousData,
    },
    mutations: {
      retry: shouldRetry,
    },
  },
})

