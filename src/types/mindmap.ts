export interface MindMapNode {
  id: string;
  word: string;
  x: number;
  y: number;
  level: number;
  parentId: string | null;
  isExpanded: boolean;
  angle: number;
}

export interface MindMapEdge {
  id: string;
  source: string;
  target: string;
  level: number;
}

export interface LevelColor {
  primary: string;
  glow: string;
  light: string;
}

export interface PanZoomState {
  x: number;
  y: number;
  scale: number;
}
