interface Option {
  value: string
  label: string
}
 
interface SegmentedControlProps {
  options: Option[]
  value: string
  onChange: (value: string) => void
}
 
function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <div className="flex items-center gap-2">
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`h-9 px-4 rounded-full text-sm font-medium transition-colors ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-white border border-gray-300 text-gray-900 hover:bg-gray-50"
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
 
export default SegmentedControl
 