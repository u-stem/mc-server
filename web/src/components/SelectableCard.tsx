import type { ReactNode } from 'react';

interface SelectableCardProps {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}

/** 選択肢を1つ選ぶカード（エディション、プリセット） */
export function SelectableCard({ selected, onSelect, children }: SelectableCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-full w-full flex-col items-start rounded-md border p-4 text-left transition-colors ${
        selected
          ? 'border-green-500 bg-accent/10 ring-1 ring-accent'
          : 'border-line-strong bg-inset hover:border-fg-muted hover:bg-raised'
      }`}
    >
      {children}
    </button>
  );
}
