/**
 * 共通アイコンコンポーネント
 * lucide-react のアイコンを再エクスポートし、カスタムアイコンも定義
 */

// lucide-react からの再エクスポート
export {
  AlertCircle,
  AlertTriangle,
  Archive,
  Blocks,
  Box,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Frown,
  HardDrive,
  Heart,
  HelpCircle,
  Info,
  Leaf,
  Loader2,
  Paintbrush,
  Play,
  Plug,
  Plus,
  Power,
  RefreshCw,
  Save,
  Scale,
  Server,
  Settings,
  Skull,
  Sparkles,
  Square,
  Trash2,
  Upload,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react';

import type { LucideProps } from 'lucide-react';

// アイコンサイズの定義
export const ICON_SIZE = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8',
} as const;

export type IconSize = keyof typeof ICON_SIZE;

// 共通のアイコンProps
export interface IconProps extends LucideProps {
  size?: IconSize;
}

// サイズクラスを取得するヘルパー
export function getIconSizeClass(size: IconSize = 'md'): string {
  return ICON_SIZE[size];
}
