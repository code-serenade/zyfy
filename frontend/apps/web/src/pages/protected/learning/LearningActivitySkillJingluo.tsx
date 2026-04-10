import ChuanchengSkillDetailBase from "@/pages/protected/learning/ChuanchengSkillDetailBase"

export default function LearningActivitySkillJingluoPage() {
  return (
    <ChuanchengSkillDetailBase
      config={{
        key: "jingluo",
        title: "经络腧穴技能认证",
        subtitle: "针灸 · 推拿 · 艾灸",
        gradient: "from-[#9b59b6] to-[#8e44ad]",
        accent: "#9b59b6",
        badge: "初/中/高级",
        meta: ["学习时长 26 学时", "穴位定位实操", "路径图谱"],
        intro: "覆盖经络循行、常用腧穴定位和临床配穴原则，强调操作规范与安全边界。",
        knowledge: [
          { title: "经络循行结构", content: "掌握十二经脉与奇经八脉的主干路径及临床意义。" },
          { title: "腧穴定位规范", content: "结合体表标志与比例法，实现关键穴位精准定位。" },
          { title: "配穴与禁忌", content: "根据证型输出配穴策略，并识别高风险操作禁忌。" },
        ],
        tags: ["经络循行", "腧穴定位", "针灸规范", "临床安全"],
        courses: [
          { title: "经络基础与路径图谱", desc: "建立经络全景与常见证型关联。", meta: "10 课时 · 讲师：经络教研组" },
          { title: "腧穴定位与配穴实训", desc: "围绕常用病种完成配穴与手法练习。", meta: "12 课时 · 讲师：临床导师" },
        ],
      }}
    />
  )
}
