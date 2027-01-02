import { Heart, Leaf, Paintbrush, Scale, Skull, Sparkles } from './Icons';

interface PresetIconProps {
  icon: string;
  className?: string;
}

export function PresetIcon({ icon, className = 'h-5 w-5' }: PresetIconProps) {
  switch (icon) {
    case 'balanced':
      return <Scale className={className} />;
    case 'lightweight':
      return <Leaf className={className} />;
    case 'creative':
      return <Paintbrush className={className} />;
    case 'hardcore':
      return <Skull className={className} />;
    case 'friendly':
      return <Heart className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
