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
  return (
    <div className="flex gap-6 border-b mb-4">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`pb-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeTab === tab.value
              ? "border-primary text-black"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export default Tabs