// Переключатель вкл/выкл в админке: зона нажатия 52×44, подпись — для чтения с экрана.

interface Props {
  on: boolean
  label: string
  testId: string
  disabled?: boolean
  onChange: (on: boolean) => void
}

export default function Switch({ on, label, testId, disabled, onChange }: Props) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} data-testid={testId} disabled={disabled}
      onClick={() => onChange(!on)}
      className="relative shrink-0 w-[52px] h-[44px] flex items-center disabled:opacity-50">
      <span className={`block w-[52px] h-[30px] rounded-full border-[1.5px] border-jewelInk transition-colors ${on ? 'bg-navy' : 'bg-cream-deep'}`} />
      <span className="absolute top-[10px] w-[24px] h-[24px] rounded-full bg-white border-[1.5px] border-jewelInk transition-all" style={{ left: on ? 25 : 3 }} />
    </button>
  )
}
