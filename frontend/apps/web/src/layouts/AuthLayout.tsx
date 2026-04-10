import { Outlet } from "react-router"
import HeaderLanguageSwitcher from "@/components/header/HeaderLanguageSwitcher"
import HeaderThemeSwitcher from "@/components/header/HeaderThemeSwitcher"

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-[1400px] justify-end gap-3 pb-5 sm:pb-8">
        <HeaderThemeSwitcher />
        <HeaderLanguageSwitcher />
      </div>

      <div className="mx-auto w-full max-w-[1400px]">
        <Outlet />
      </div>
    </div>
  )
}
