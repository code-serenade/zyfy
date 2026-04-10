import { useState } from "react"

export default function ChuanchengUserRoleSelectPage() {
  const [role, setRole] = useState<"teacher" | "student" | "enterprise" | "expert">("student")

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="mx-auto w-full max-w-2xl rounded-xl bg-white p-8 shadow-md">
        <h2 className="text-2xl font-bold text-[#333]">设置角色</h2>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            { key: "teacher", label: "教师", icon: "🧑‍🏫" },
            { key: "student", label: "学生", icon: "🧑‍🎓" },
            { key: "enterprise", label: "企业", icon: "🏢" },
            { key: "expert", label: "专家", icon: "🧠" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRole(item.key as typeof role)}
              className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left ${role === item.key ? "border-[#ff6633] bg-[#fff6f2]" : "border-[#e0e0e0]"}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff5f0] text-xl">{item.icon}</span>
              <span className="text-sm font-medium text-[#333]">{item.label}</span>
            </button>
          ))}
        </div>

        <form className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm text-[#333]">姓名</span>
            <input className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm outline-none focus:border-[#ff6633]" placeholder="请输入姓名" />
          </label>

          {role !== "student" ? (
            <label className="block">
              <span className="mb-1 block text-sm text-[#333]">所属单位</span>
              <input className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm outline-none focus:border-[#ff6633]" placeholder="请输入所属单位" />
            </label>
          ) : null}

          <label className="block">
            <span className="mb-1 block text-sm text-[#333]">资料上传</span>
            <button type="button" className="h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white">上传资质</button>
            <p className="mt-1 text-xs text-[#ff6633]">支持 png/jpg/jpeg，角色认证后生效。</p>
          </label>

          <button type="button" className="h-11 w-full rounded-md bg-[#333] text-white">提交</button>
        </form>
      </section>
    </div>
  )
}
