interface ToggleTrackProps {
  checked: boolean;
  className?: string;
}

/** オン・オフのつまみの見た目だけ。操作は、囲む側の checkbox か button が受け持つ */
export function ToggleTrack({ checked, className = '' }: ToggleTrackProps) {
  return (
    <span
      aria-hidden="true"
      className={`relative block h-6 w-11 shrink-0 rounded-full border transition-colors ${
        checked ? 'border-accent bg-accent' : 'border-line-strong bg-inset'
      } ${className}`}
    >
      <span
        className={`absolute top-[3px] left-[3px] h-4 w-4 rounded-full transition-transform ${
          checked ? 'translate-x-5 bg-on-accent' : 'bg-fg-muted'
        }`}
      />
    </span>
  );
}

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative block">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <ToggleTrack
          checked={checked}
          className="outline-offset-2 outline-accent peer-focus-visible:outline-2"
        />
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-fg-muted">{description}</span>}
      </span>
    </label>
  );
}
