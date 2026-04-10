import { useEffect, useRef, useState } from "react"

interface MedicineInstructionsModalProps {
  open: boolean
  onConfirm: () => void
}

export default function MedicineInstructionsModal({ open, onConfirm }: MedicineInstructionsModalProps) {
  const contentRef = useRef<HTMLDivElement | null>(null)
  const [hasReadToBottom, setHasReadToBottom] = useState(false)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!open) return
    setHasReadToBottom(false)
    setChecked(false)
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="bg-[linear-gradient(135deg,#b91c1c_0%,#991b1b_100%)] px-6 py-4 text-white">
          <h2 className="text-xl font-bold">重要提示：服药方法和禁忌</h2>
          <p className="mt-1 text-sm text-red-100">当前处方包含附子类药物，请完整阅读并确认。</p>
        </div>

        <div
          ref={contentRef}
          className="flex-1 space-y-4 overflow-y-auto px-6 py-4"
          onScroll={(e) => {
            const el = e.currentTarget
            const bottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10
            if (bottom) setHasReadToBottom(true)
          }}
        >
          <section className="rounded-lg border-2 border-red-300 bg-red-50 p-4 text-sm text-red-800">
            <p className="text-base font-semibold">特别警告</p>
            <p className="mt-2">本处方含有附子、川乌等温热峻药，服用不当可能产生不良反应。</p>
          </section>

          <section className="space-y-3 rounded-lg border border-[#e5e7eb] p-4 text-sm leading-6 text-[#374151]">
            <p><strong>一、服药方法：</strong>每日 2 次，饭后 1 小时，药液需温热后服用。</p>
            <p><strong>二、禁用药物饮品：</strong>清热解毒类药物及寒凉饮品禁用。</p>
            <p><strong>三、药物间隔：</strong>中药与其他药物至少间隔 1 小时。</p>
            <p><strong>四、饮食禁忌：</strong>忌生冷、油炸、辛辣、酒精及低温饮水。</p>
            <p><strong>五、重病患者忌口：</strong>八荤四素严格忌食。</p>
            <p><strong>六、忌酒（重点）：</strong>附子、川乌与酒同用可能引发不良反应。</p>
            <p><strong>七、排邪反应：</strong>发热/腹泻可能为排邪反应，勿自行加用退热止泻药。</p>
          </section>

          {!hasReadToBottom ? (
            <p className="rounded-lg border-2 border-blue-300 bg-blue-50 py-3 text-center text-sm font-semibold text-blue-700">
              请滚动到底部阅读全部内容后再确认
            </p>
          ) : null}

          <label className="flex items-start gap-3 rounded-lg border-2 border-yellow-400 bg-yellow-50 p-4 text-sm text-[#374151]">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-1 h-5 w-5"
            />
            <span>我已完整阅读并理解以上服药方法和禁忌事项，将严格遵守。</span>
          </label>
        </div>

        <div className="border-t border-[#e5e7eb] bg-[#f9fafb] px-6 py-4">
          <button
            type="button"
            disabled={!hasReadToBottom || !checked}
            onClick={onConfirm}
            className="h-11 w-full rounded-lg bg-[#b91c1c] text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            我已阅读并理解
          </button>
        </div>
      </div>
    </div>
  )
}
