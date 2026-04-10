import ChuanchengSkillDetailBase from "@/pages/protected/learning/ChuanchengSkillDetailBase"

export default function LearningActivitySkillFangjiPage() {
  return (
    <ChuanchengSkillDetailBase
      config={{
        key: "fangji",
        title: "方剂学技能认证",
        subtitle: "桂枝法 · 附子法",
        gradient: "from-[#4caf50] to-[#8bc34a]",
        accent: "#4caf50",
        badge: "初/中/高级",
        meta: ["学习时长 28 学时", "组方判卷", "禁忌提醒"],
        intro: "聚焦扶阳体系常用方药，强化组方逻辑、加减化裁与风险识别能力。",
        knowledge: [
          { title: "君臣佐使结构", content: "理解组方结构与药物权重，确保方义一致。" },
          { title: "加减化裁原则", content: "基于证候变化做安全且有效的处方调整。" },
          { title: "配伍禁忌", content: "识别常见用药冲突，降低临床使用风险。" },
        ],
        tags: ["组方结构", "加减化裁", "配伍禁忌", "方义一致性"],
        courses: [
          { title: "桂枝法体系训练", desc: "围绕桂枝法进行证候到方药映射练习。", meta: "10 课时 · 讲师：方剂教研组" },
          { title: "附子法临床实践", desc: "对典型病案进行加减化裁与风险核验。", meta: "12 课时 · 讲师：临床导师" },
        ],
      }}
    />
  )
}
