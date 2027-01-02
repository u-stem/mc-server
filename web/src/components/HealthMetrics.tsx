import type { HealthState, ServerType } from '@/types';
import { supportsTps } from '@/types';
import { StatValue } from './StatValue';

interface HealthMetricsProps {
  state: HealthState;
  serverType: ServerType;
}

/** 最後のヘルスチェックで取れた TPS とメモリ使用率 */
export function HealthMetrics({ state, serverType }: HealthMetricsProps) {
  // 停止中のチェックは計測をせず、state に前の起動中の値が残る
  const measured = state.currentStatus !== 'unknown';
  const tps = measured ? state.lastTps?.toFixed(1) : undefined;
  const memory = measured ? state.lastMemoryPercent?.toFixed(1) : undefined;

  return (
    <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
      {supportsTps(serverType) && (
        <div>
          <span className="text-fg-muted">TPS: </span>
          <span className="font-mono">
            <StatValue value={tps} />
          </span>
        </div>
      )}
      <div>
        <span className="text-fg-muted">メモリ: </span>
        <span className="font-mono">
          <StatValue value={memory && `${memory}%`} />
        </span>
      </div>
    </div>
  );
}
