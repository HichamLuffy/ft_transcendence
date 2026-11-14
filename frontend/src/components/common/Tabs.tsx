import { useCallback, useLayoutEffect, useRef, useState } from "react"

interface Tab {
  value: string
  label: string
}

interface TabsProps {
  tabs: Tab[]
  activeTab: string
  onChange: (value: string) => void
}

function Tabs({ tabs, activeTab, onChange }: TabsProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })
  const [ready, setReady] = useState(false)

  const updateIndicator = useCallback(() => {
    const el = tabRefs.current[activeTab]
    if (!el) return
    setIndicator({ left: el.offsetLeft, width: el.offsetWidth })
  }, [activeTab])

  // Measure before paint so the indicator never flashes at the wrong spot
  useLayoutEffect(() => {
    updateIndicator()
    setReady(true)
  }, [updateIndicator, tabs])

  // Keep it aligned if the container or labels change size (resize, font load)
  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(updateIndicator)
    observer.observe(container)
    Object.values(tabRefs.current).forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [updateIndicator, tabs])

  return (
    <div ref={containerRef} className="relative mb-4 flex gap-6 border-b">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          ref={(el) => {
            tabRefs.current[tab.value] = el
          }}
          onClick={() => onChange(tab.value)}
          className={`pb-3 text-sm font-medium transition-colors ${
            activeTab === tab.value
              ? "text-black"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {tab.label}
        </button>
      ))}

      <span
        aria-hidden
        className={`pointer-events-none absolute -bottom-px h-0.5 bg-primary ${
          ready ? "transition-all duration-300 ease-out" : ""
        }`}
        style={{ left: indicator.left, width: indicator.width }}
      />
    </div>
  )
}

export default Tabs