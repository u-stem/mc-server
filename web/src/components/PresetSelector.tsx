'use client';

import { SERVER_PRESETS, type ServerPreset } from '@/types';
import { PresetIcon } from './PresetIcon';
import { SelectableCard } from './SelectableCard';
import { Tag } from './Tag';

interface PresetSelectorProps {
  selectedPresetId: string;
  onSelect: (presetId: string) => void;
}

export function PresetSelector({ selectedPresetId, onSelect }: PresetSelectorProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="block text-sm font-medium text-fg-soft">プリセット</legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SERVER_PRESETS.map((preset) => (
          <PresetCard
            key={preset.id}
            preset={preset}
            isSelected={selectedPresetId === preset.id}
            onSelect={() => onSelect(preset.id)}
          />
        ))}
      </div>
    </fieldset>
  );
}

interface PresetCardProps {
  preset: ServerPreset;
  isSelected: boolean;
  onSelect: () => void;
}

function PresetCard({ preset, isSelected, onSelect }: PresetCardProps) {
  return (
    <SelectableCard selected={isSelected} onSelect={onSelect}>
      <span className="flex items-center gap-2">
        <PresetIcon
          icon={preset.icon}
          className={`h-4 w-4 shrink-0 ${isSelected ? 'text-accent' : 'text-fg-muted'}`}
        />
        <span className="min-w-0 text-sm font-semibold">{preset.name}</span>
        {preset.recommended && <Tag tone="accent">推奨</Tag>}
      </span>
      <span className="mt-1.5 block text-xs leading-relaxed text-fg-muted">
        {preset.description}
      </span>
    </SelectableCard>
  );
}
