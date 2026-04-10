import ChuanchengSkillDetailBase from "@/pages/protected/learning/ChuanchengSkillDetailBase"

export default function LearningActivitySkillFuyangPage() {
  return (
    <ChuanchengSkillDetailBase
      config={{
        key: "fuyang",
        title: "中原火神扶阳理论认证",
        subtitle: "阳主阴从 · 脉法药三位一体",
        gradient: "from-[#2196f3] to-[#1976d2]",
        accent: "#2196f3",
        badge: "高级认证",
        meta: ["学习时长 30 学时", "案例答辩", "证书入档"],
        intro: "聚焦扶阳学派理论体系与临床迁移能力，通过病机推演、诊疗路径与答辩完成综合认证。",
        knowledge: [
          { title: "阳主阴从核心", content: "理解扶阳立论与辨治主轴，建立证候-病机-治法映射。" },
          { title: "脉法药协同", content: "围绕脉象识别与用药策略，形成可追溯诊疗证据链。" },
          { title: "临床迁移能力", content: "对典型病案进行复盘，输出可落地的个体化治疗方案。" },
        ],
        tags: ["扶阳理论", "病机推演", "证据链答辩", "临床迁移"],
        courses: [
          { title: "阳主阴从理论总论", desc: "系统梳理扶阳立论与诊疗原则。", meta: "8 课时 · 讲师：卢崇汉" },
          { title: "脉法药综合实训", desc: "以病例驱动完成脉象到方药的闭环练习。", meta: "12 课时 · 讲师：传承教研组" },
        ],
      }}
    />
  )
}
