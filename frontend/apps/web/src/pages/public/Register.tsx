import { useMemo } from "react"
import { Link, useNavigate } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTranslation } from "react-i18next"
import { registerApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { createRegisterSchema } from "@/forms/authSchemas"

const cardClassName =
  "grid min-h-[620px] overflow-hidden rounded-xl border border-[#e6e6e6] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] md:grid-cols-2"

const inputClassName =
  "h-12 w-full rounded-md border border-[#e0e0e0] px-4 text-[16px] text-[#333] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#ff6633] focus:shadow-[0_0_0_3px_rgba(255,102,51,0.1)]"

export default function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const registerSchema = useMemo(() => createRegisterSchema(t), [t])
  type RegisterFormValues = z.infer<typeof registerSchema>

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      username: values.username.trim(),
      password: values.password,
      display_name: values.displayName.trim() || undefined,
      email: values.email.trim() || undefined,
    }

    try {
      await registerApi(payload)
      navigate("/login", { replace: true })
    } catch (err) {
      console.error("Register failed:", err)
      showGlobalError(err)
    }
  })

  return (
    <div className={cardClassName}>
      <section className="hidden bg-[linear-gradient(135deg,#fff3ee_0%,#ffe8dd_100%)] p-12 md:block">
        <p className="mb-8 text-sm tracking-[0.2em] text-[#8f6c5d]">中原火神扶阳传承平台</p>
        <h1 className="mb-6 text-5xl leading-tight font-semibold text-[#2b2b2b]">
          创建你的账号
          <br />
          开始传承学习
        </h1>
        <p className="mb-3 text-lg text-[#5e5e5e]">理论课程 · 临床协同 · 医案实践</p>
        <p className="text-base text-[#767676]">完成注册后即可进入患者端、医生端与管理端协同流程。</p>

        <div className="mt-10 grid grid-cols-2 gap-3 text-sm text-[#5d5d5d]">
          <div className="rounded-lg border border-[#ffd8c8] bg-[#fff8f5] px-4 py-3">课程体系</div>
          <div className="rounded-lg border border-[#ffd8c8] bg-[#fff8f5] px-4 py-3">诊疗协同</div>
          <div className="rounded-lg border border-[#ffd8c8] bg-[#fff8f5] px-4 py-3">数据追踪</div>
          <div className="rounded-lg border border-[#ffd8c8] bg-[#fff8f5] px-4 py-3">统一工作台</div>
        </div>
      </section>

      <section className="relative bg-white px-8 py-10 sm:px-12 md:py-14">
        <h2 className="mb-2 text-4xl font-semibold text-[#1f1f1f]">注册账号</h2>
        <p className="mb-8 text-base text-[#666]">填写信息完成注册，随后登录进入原型产品。</p>

        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-2 block text-base font-medium text-[#333]">用户名</span>
            <input
              type="text"
              className={inputClassName}
              placeholder="请输入用户名"
              {...register("username")}
            />
            {errors.username && (
              <p className="mt-2 text-sm text-[#d4380d]">{errors.username.message}</p>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block text-base font-medium text-[#333]">显示名称</span>
            <input
              type="text"
              className={inputClassName}
              placeholder="请输入显示名称"
              {...register("displayName")}
            />
            {errors.displayName && (
              <p className="mt-2 text-sm text-[#d4380d]">{errors.displayName.message}</p>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block text-base font-medium text-[#333]">邮箱</span>
            <input
              type="email"
              className={inputClassName}
              placeholder="请输入邮箱"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-2 text-sm text-[#d4380d]">{errors.email.message}</p>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block text-base font-medium text-[#333]">密码</span>
            <input
              type="password"
              className={inputClassName}
              placeholder="请输入密码"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-2 text-sm text-[#d4380d]">{errors.password.message}</p>
            )}
          </label>

          <label className="block">
            <span className="mb-2 block text-base font-medium text-[#333]">确认密码</span>
            <input
              type="password"
              className={inputClassName}
              placeholder="请再次输入密码"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="mt-2 text-sm text-[#d4380d]">{errors.confirmPassword.message}</p>
            )}
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-12 w-full rounded-md bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] text-lg font-medium text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "注册中..." : "注册"}
          </button>
        </form>

        <p className="mt-6 text-base text-[#666]">
          已有账号？
          <Link to="/login" className="ml-2 font-medium text-[#ff6633] hover:underline">
            去登录
          </Link>
        </p>
      </section>
    </div>
  )
}
