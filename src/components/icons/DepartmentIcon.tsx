import {
  Leaf,
  Activity,
  Flower2,
  Speech,
  Stethoscope,
  HandHelping,
  Heart,
  Brain,
  Baby,
  Bone,
  Sparkles,
} from 'lucide-react';

interface DepartmentIconProps {
  icon?: string | null;
  slug?: string | null;
  className?: string;
}

const ICON_MAP = {
  leaf: Leaf,
  activity: Activity,
  flower2: Flower2,
  speech: Speech,
  stethoscope: Stethoscope,
  handhelping: HandHelping,
  heart: Heart,
  brain: Brain,
  baby: Baby,
  bone: Bone,
  sparkles: Sparkles,
} as const;

const SLUG_ICON_MAP: Record<string, keyof typeof ICON_MAP> = {
  'ayurveda-treatments': 'leaf',
  'physiotherapy-rehabilitation': 'activity',
  'naturopathy-yoga': 'flower2',
  'speech-therapy': 'speech',
  'lifestyle-clinic': 'speech',
  'advanced-ano-rectal-clinic': 'stethoscope',
  'occupational-therapy': 'handhelping',
};

export default function DepartmentIcon({
  icon,
  slug,
  className = 'w-5 h-5',
}: DepartmentIconProps) {
  const normalizedIcon = (icon || '').trim().toLowerCase() as keyof typeof ICON_MAP;
  if (normalizedIcon && normalizedIcon in ICON_MAP) {
    const IconComp = ICON_MAP[normalizedIcon];
    return <IconComp className={className} aria-hidden="true" />;
  }

  const slugKey = (slug || '').trim().toLowerCase();
  const mappedKey = SLUG_ICON_MAP[slugKey];
  if (mappedKey) {
    const IconComp = ICON_MAP[mappedKey];
    return <IconComp className={className} aria-hidden="true" />;
  }

  return <Leaf className={className} aria-hidden="true" />;
}
