import ChuanchengSkillDetailBase from "@/pages/protected/learning/ChuanchengSkillDetailBase"

export default function LearningActivitySkillMaizhenPage() {
  return (
    <ChuanchengSkillDetailBase
      config={{
        key: "maizhen",
        title: "脉诊技能认证考核",
        subtitle: "浮沉迟数 · 辨证施治",
        gradient: "from-[#ff8c00] to-[#ff6633]",
        accent: "#ff8c00",
        badge: "常年开放",
        meta: ["学习时长 24 学时", "脉象识别", "病例联动"],
        intro: "围绕脉象识别与病机判断，建立从脉诊结论到处方决策的完整链路。",
        knowledge: [
          { title: "脉象基础", content: "掌握浮沉迟数、弦滑细涩等脉象特征与临床意义。" },
          { title: "辨证联动", content: "将脉象结果与四诊信息合并，形成证型判断。" },
          { title: "处方衔接", content: "在病机框架下完成治法与方药的匹配输出。" },
        ],
        tags: ["脉象识别", "辨证推理", "处方联动", "病例复盘"],
        courses: [
          { title: "脉象识别进阶", desc: "分层训练常见脉象与疑难脉象。", meta: "9 课时 · 讲师：脉诊教研组" },
          { title: "脉法药一体化案例", desc: "在病案中完成从脉诊到方案输出。", meta: "10 课时 · 讲师：临床导师" },
        ],
      }}
    />
  )
}
