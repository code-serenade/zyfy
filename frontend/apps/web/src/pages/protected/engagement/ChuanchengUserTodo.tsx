import { useMemo, useState } from "react"
import { useLocation } from "react-router"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"

type TodoItem = {
  id: string
  title: string
  tag: "课程学习" | "技能认证" | "临床实践"
  due: string
  priority: "high" | "medium" | "low"
  done: boolean
}

const initialTodos: TodoItem[] = [
  { id: "t1", title: "完成《阳主阴从论》视频课程学习", tag: "课程学习", due: "2026-04-20", priority: "high", done: false },
  { id: "t2", title: "完成脉诊技能认证考核报名", tag: "技能认证", due: "2026-04-22", priority: "high", done: false },
  { id: "t3", title: "阅读《卢氏临证实验录》痹症案 5 例", tag: "临床实践", due: "2026-04-25", priority: "medium", done: false },
  { id: "t4", title: "学习桂枝法与附子法的配伍规律", tag: "课程学习", due: "2026-04-28", priority: "medium", done: false },
  { id: "t5", title: "完成《扶阳医学导论》第一章学习", tag: "课程学习", due: "2026-04-06", priority: "low", done: true },
  { id: "t6", title: "阅读《医理真传》坎离卦解章节", tag: "临床实践", due: "2026-04-04", priority: "low", done: true },
]

function todoPriorityClass(p: TodoItem["priority"]) {
  if (p === "high") return "bg-[#fff1f0] text-[#ff4d4f]"
  if (p === "medium") return "bg-[#fff7e6] text-[#fa8c16]"
  return "bg-[#f6ffed] text-[#52c41a]"
}

export default function ChuanchengUserTodoPage() {
  const location = useLocation()
  const [todos, setTodos] = useState(initialTodos)
  const [tab, setTab] = useState<"all" | "doing" | "done">("all")

  const visible = useMemo(() => {
    if (tab === "doing") return todos.filter((t) => !t.done)
    if (tab === "done") return todos.filter((t) => t.done)
    return todos
  }, [tab, todos])

  return (
    <ChuanchengUserShell title="待办事项" subtitle="用户中心 · 学习任务调度" pathname={location.pathname}>
      <section className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-[#f0f0f0] px-6 pt-5 pb-3">
          <h2 className="text-2xl font-bold text-[#333]">待办事项</h2>
        </div>

        <div className="flex gap-6 border-b border-[#f0f0f0] px-6 text-sm">
          <button type="button" onClick={() => setTab("all")} className={`py-3 ${tab === "all" ? "border-b-2 border-[#ff6633] text-[#ff6633]" : "text-[#666]"}`}>全部 ({todos.length})</button>
          <button type="button" onClick={() => setTab("doing")} className={`py-3 ${tab === "doing" ? "border-b-2 border-[#ff6633] text-[#ff6633]" : "text-[#666]"}`}>进行中 ({todos.filter((t) => !t.done).length})</button>
          <button type="button" onClick={() => setTab("done")} className={`py-3 ${tab === "done" ? "border-b-2 border-[#ff6633] text-[#ff6633]" : "text-[#666]"}`}>已完成 ({todos.filter((t) => t.done).length})</button>
        </div>

        <div>
          {visible.map((item) => (
            <article key={item.id} className="flex items-start gap-4 border-b border-[#f0f0f0] px-6 py-5">
              <button type="button" onClick={() => setTodos((prev) => prev.map((t) => (t.id === item.id ? { ...t, done: !t.done } : t)))} className={`mt-1 h-5 w-5 rounded-full border-2 ${item.done ? "border-[#52c41a] bg-[#52c41a]" : "border-[#ddd]"}`} aria-label="toggle todo">
                {item.done ? <span className="-mt-[3px] block text-[11px] text-white">✓</span> : null}
              </button>
              <div className="flex-1">
                <p className={`text-sm ${item.done ? "text-[#999] line-through" : "text-[#333]"}`}>
                  <span className="mr-2 rounded px-2 py-0.5 text-xs bg-[#e6f7ff] text-[#1890ff]">{item.tag}</span>
                  {item.title}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-[#999]">
                  <span>截止：{item.due}</span>
                  <span className={`rounded px-2 py-0.5 ${todoPriorityClass(item.priority)}`}>{item.priority === "high" ? "高优先级" : item.priority === "medium" ? "中优先级" : "低优先级"}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </ChuanchengUserShell>
  )
}
