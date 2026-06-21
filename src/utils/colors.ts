import { LevelColor } from '@/types/mindmap';

export const levelColors: LevelColor[] = [
  { primary: '#3B82F6', glow: '#60A5FA', light: '#93C5FD' },
  { primary: '#8B5CF6', glow: '#A78BFA', light: '#C4B5FD' },
  { primary: '#EC4899', glow: '#F472B6', light: '#F9A8D4' },
  { primary: '#F97316', glow: '#FB923C', light: '#FDBA74' },
  { primary: '#10B981', glow: '#34D399', light: '#6EE7B7' },
  { primary: '#06B6D4', glow: '#22D3EE', light: '#67E8F9' },
  { primary: '#F43F5E', glow: '#FB7185', light: '#FDA4AF' },
  { primary: '#84CC16', glow: '#A3E635', light: '#BEF264' },
];

export function getLevelColor(level: number): LevelColor {
  return levelColors[level % levelColors.length];
}
