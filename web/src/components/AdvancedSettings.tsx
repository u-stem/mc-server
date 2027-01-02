'use client';

import type { PresetSettings } from '@/types';
import { Accordion } from './Accordion';
import { Input } from './Input';
import { Select } from './Select';
import { Toggle } from './Toggle';

interface AdvancedSettingsProps {
  settings: Partial<PresetSettings>;
  baseSettings: PresetSettings;
  onChange: (settings: Partial<PresetSettings>) => void;
}

export function AdvancedSettings({ settings, baseSettings, onChange }: AdvancedSettingsProps) {
  // 現在の値を取得（カスタム設定があればそれを、なければプリセットのデフォルト）
  const getValue = <K extends keyof PresetSettings>(key: K): PresetSettings[K] => {
    return settings[key] !== undefined ? (settings[key] as PresetSettings[K]) : baseSettings[key];
  };

  // 値を更新
  const handleChange = <K extends keyof PresetSettings>(key: K, value: PresetSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  // boolean型の値を更新するヘルパー
  const handleBooleanChange = (key: keyof PresetSettings, checked: boolean) => {
    handleChange(key, checked as PresetSettings[typeof key]);
  };

  // number型の値を更新するヘルパー
  const handleNumberChange = (key: keyof PresetSettings, value: number) => {
    handleChange(key, value as PresetSettings[typeof key]);
  };

  return (
    <Accordion title="詳細設定">
      <div className="space-y-6">
        <section>
          <h4 className="text-sm font-medium text-fg-soft mb-3">JVM設定</h4>
          <div className="space-y-3">
            <Toggle
              label="Aikar's Flags（GC最適化）"
              description="推奨: ON - ガベージコレクションを最適化します"
              checked={getValue('useAikarFlags')}
              onChange={(checked) => handleBooleanChange('useAikarFlags', checked)}
            />
          </div>
        </section>

        <section>
          <h4 className="text-sm font-medium text-fg-soft mb-3">パフォーマンス</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              label="描画距離"
              min={3}
              max={32}
              value={getValue('viewDistance')}
              onChange={(e) =>
                handleNumberChange('viewDistance', parseInt(e.target.value, 10) || 10)
              }
              helperText="3-32 (推奨: 10、低スペック: 6-8)"
            />
            <Input
              type="number"
              label="シミュレーション距離"
              min={3}
              max={32}
              value={getValue('simulationDistance')}
              onChange={(e) =>
                handleNumberChange('simulationDistance', parseInt(e.target.value, 10) || 10)
              }
              helperText="3-32 (描画距離以下を推奨)"
            />
          </div>
        </section>

        <section>
          <h4 className="text-sm font-medium text-fg-soft mb-3">ゲームプレイ</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Select
              label="難易度"
              value={getValue('difficulty')}
              onChange={(e) =>
                handleChange('difficulty', e.target.value as PresetSettings['difficulty'])
              }
              options={[
                { value: 'peaceful', label: 'ピースフル（モンスター無し）' },
                { value: 'easy', label: 'イージー' },
                { value: 'normal', label: 'ノーマル' },
                { value: 'hard', label: 'ハード' },
              ]}
            />
            <Select
              label="ゲームモード"
              value={getValue('gamemode')}
              onChange={(e) =>
                handleChange('gamemode', e.target.value as PresetSettings['gamemode'])
              }
              options={[
                { value: 'survival', label: 'サバイバル' },
                { value: 'creative', label: 'クリエイティブ' },
                { value: 'adventure', label: 'アドベンチャー' },
                { value: 'spectator', label: 'スペクテイター' },
              ]}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Toggle
              label="PvP"
              description="プレイヤー同士の戦闘"
              checked={getValue('pvp')}
              onChange={(checked) => handleBooleanChange('pvp', checked)}
            />
            <Toggle
              label="ハードコア"
              description="死亡時にスペクテイター"
              checked={getValue('hardcore')}
              onChange={(checked) => handleBooleanChange('hardcore', checked)}
            />
            <Toggle
              label="飛行許可"
              description="サバイバルでの飛行"
              checked={getValue('allowFlight')}
              onChange={(checked) => handleBooleanChange('allowFlight', checked)}
            />
            <Toggle
              label="ゲームモード強制"
              description="参加時にリセット"
              checked={getValue('forceGamemode')}
              onChange={(checked) => handleBooleanChange('forceGamemode', checked)}
            />
          </div>
        </section>

        <section>
          <h4 className="text-sm font-medium text-fg-soft mb-3">スポーン設定</h4>
          <div className="mb-4 grid gap-4 sm:grid-cols-3">
            <Toggle
              label="モンスター出現"
              description="敵対的なMob"
              checked={getValue('spawnMonsters')}
              onChange={(checked) => handleBooleanChange('spawnMonsters', checked)}
            />
            <Toggle
              label="動物出現"
              description="受動的なMob"
              checked={getValue('spawnAnimals')}
              onChange={(checked) => handleBooleanChange('spawnAnimals', checked)}
            />
            <Toggle
              label="村人出現"
              description="NPC"
              checked={getValue('spawnNpcs')}
              onChange={(checked) => handleBooleanChange('spawnNpcs', checked)}
            />
          </div>
          <div className="max-w-xs">
            <Input
              type="number"
              label="スポーン保護範囲"
              min={0}
              max={100}
              value={getValue('spawnProtection')}
              onChange={(e) =>
                handleNumberChange('spawnProtection', parseInt(e.target.value, 10) || 0)
              }
              helperText="0-100 (0で無効)"
            />
          </div>
        </section>
      </div>
    </Accordion>
  );
}
