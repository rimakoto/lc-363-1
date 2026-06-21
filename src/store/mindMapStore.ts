import { create } from 'zustand';
import { MindMapNode, MindMapEdge } from '@/types/mindmap';
import { generateAssociatedWords, getChildCount } from '@/utils/wordAssociation';

interface HistoryEntry {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}

interface MindMapState {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  history: HistoryEntry[];
  historyIndex: number;
  isInitialized: boolean;
  
  initializeMindMap: (word: string) => void;
  expandNode: (nodeId: string) => void;
  deleteNode: (nodeId: string) => void;
  reset: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  saveToLocal: () => void;
  loadFromLocal: () => boolean;
}

const STORAGE_KEY = 'mindmap-data';
const LEVEL_DISTANCE = 240;

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function saveHistory(state: MindMapState): MindMapState {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push({
    nodes: JSON.parse(JSON.stringify(state.nodes)),
    edges: JSON.parse(JSON.stringify(state.edges)),
  });
  return {
    ...state,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
}

function estimateNodeSize(word: string, level: number): { width: number; height: number } {
  const fontSize = level === 0 ? 18 : level === 1 ? 15 : 13;
  const paddingX = level === 0 ? 24 : level === 1 ? 18 : 14;
  const paddingY = level === 0 ? 14 : level === 1 ? 10 : 8;
  const textWidth = word.length * fontSize * 0.6;
  return {
    width: textWidth + paddingX * 2,
    height: fontSize * 1.6 + paddingY * 2,
  };
}

function calculateChildPositions(
  parentX: number,
  parentY: number,
  parentAngle: number,
  words: string[],
  level: number,
  allExistingNodes: MindMapNode[] = []
): { x: number; y: number; angle: number }[] {
  const positions: { x: number; y: number; angle: number }[] = [];
  const count = words.length;

  if (count === 0) return positions;

  const childLevel = level + 1;
  const isCenter = level === 0;

  const nodeSizes = words.map((w) => estimateNodeSize(w, childLevel));
  const maxNodeWidth = Math.max(...nodeSizes.map((s) => s.width));
  const maxNodeHeight = Math.max(...nodeSizes.map((s) => s.height));

  let baseDistance = LEVEL_DISTANCE + level * level * 80 + level * 60;
  const gap = 35;

  const totalArcLength = nodeSizes.reduce((sum, s) => sum + s.width, 0) + (count - 1) * gap;

  let distance: number;
  let spreadAngle: number;
  let centerAngle: number;

  if (isCenter) {
    spreadAngle = 2 * Math.PI;
    const minRadius = totalArcLength / (2 * Math.PI) + maxNodeHeight * 0.6;
    distance = Math.max(baseDistance, minRadius);
    centerAngle = -Math.PI / 2;
  } else {
    centerAngle = parentAngle;

    const depthFactor = Math.min(level / 3, 1);
    const maxSpread = Math.PI * (0.32 - depthFactor * 0.12);
    const minSpread = Math.PI * (0.13 - depthFactor * 0.04);

    const angleAtBase = totalArcLength / baseDistance;

    if (angleAtBase <= maxSpread) {
      spreadAngle = Math.max(minSpread, angleAtBase + Math.PI * 0.03);
      distance = baseDistance + maxNodeWidth * 0.25;
    } else {
      spreadAngle = maxSpread;
      const minDistanceForSpread = totalArcLength / maxSpread;
      distance = Math.max(baseDistance + maxNodeWidth * 0.25, minDistanceForSpread * 1.25);
    }
  }

  if (count === 1) {
    const angle = centerAngle;
    positions.push({
      x: parentX + Math.cos(angle) * distance,
      y: parentY + Math.sin(angle) * distance,
      angle,
    });
  } else {
    let accumulatedAngle = 0;
    const startAngle = centerAngle - spreadAngle / 2;

    for (let i = 0; i < count; i++) {
      const nodeWidthAngle = (nodeSizes[i].width / totalArcLength) * spreadAngle;
      const angle = startAngle + accumulatedAngle + nodeWidthAngle / 2;

      positions.push({
        x: parentX + Math.cos(angle) * distance,
        y: parentY + Math.sin(angle) * distance,
        angle,
      });

      accumulatedAngle += nodeWidthAngle;
      if (i < count - 1) {
        accumulatedAngle += (gap / totalArcLength) * spreadAngle;
      }
    }
  }

  if (allExistingNodes.length > 0) {
    let needsAdjustment = true;
    let adjustmentIterations = 0;
    let currentDistance = distance;

    while (needsAdjustment && adjustmentIterations < 5) {
      needsAdjustment = false;

      for (let pi = 0; pi < positions.length; pi++) {
        const pos = positions[pi];
        const posSize = nodeSizes[pi];
        const posLeft = pos.x;
        const posTop = pos.y;
        const posRight = pos.x + posSize.width;
        const posBottom = pos.y + posSize.height;

        for (const existingNode of allExistingNodes) {
          const exSize = estimateNodeSize(existingNode.word, existingNode.level);
          const exLeft = existingNode.x;
          const exTop = existingNode.y;
          const exRight = existingNode.x + exSize.width;
          const exBottom = existingNode.y + exSize.height;

          const safetyMargin = 25;
          const overlapX =
            posLeft - safetyMargin < exRight && posRight + safetyMargin > exLeft;
          const overlapY =
            posTop - safetyMargin < exBottom && posBottom + safetyMargin > exTop;

          if (overlapX && overlapY) {
            needsAdjustment = true;
            currentDistance *= 1.35;
            break;
          }
        }
        if (needsAdjustment) break;
      }

      if (needsAdjustment) {
        distance = currentDistance;
        for (let pi = 0; pi < positions.length; pi++) {
          const angle = positions[pi].angle;
          positions[pi].x = parentX + Math.cos(angle) * distance;
          positions[pi].y = parentY + Math.sin(angle) * distance;
        }
      }
      adjustmentIterations++;
    }
  }

  return positions;
}

export const useMindMapStore = create<MindMapState>((set, get) => ({
  nodes: [],
  edges: [],
  history: [],
  historyIndex: -1,
  isInitialized: false,

  initializeMindMap: (word: string) => {
    const centerNode: MindMapNode = {
      id: generateId(),
      word,
      x: 0,
      y: 0,
      level: 0,
      parentId: null,
      isExpanded: true,
      angle: 0,
    };

    const childCount = getChildCount(0);
    const words = generateAssociatedWords(word, childCount);
    const positions = calculateChildPositions(0, 0, 0, words, 0, [centerNode]);

    const newNodes: MindMapNode[] = [];
    const newEdges: MindMapEdge[] = [];

    words.forEach((w, index) => {
      const childId = generateId();
      newNodes.push({
        id: childId,
        word: w,
        x: positions[index].x,
        y: positions[index].y,
        level: 1,
        parentId: centerNode.id,
        isExpanded: false,
        angle: positions[index].angle,
      });

      newEdges.push({
        id: `edge-${childId}`,
        source: centerNode.id,
        target: childId,
        level: 0,
      });
    });

    const state: MindMapState = {
      ...get(),
      nodes: [centerNode, ...newNodes],
      edges: newEdges,
      isInitialized: true,
    };

    const withHistory = saveHistory(state);
    set(withHistory);
  },

  expandNode: (nodeId: string) => {
    const state = get();
    const node = state.nodes.find((n) => n.id === nodeId);
    if (!node || node.isExpanded) return;

    const childCount = getChildCount(node.level);
    const words = generateAssociatedWords(node.word, childCount);
    const positions = calculateChildPositions(node.x, node.y, node.angle, words, node.level, state.nodes);

    const newNodes: MindMapNode[] = [];
    const newEdges: MindMapEdge[] = [];

    words.forEach((word, index) => {
      const childId = generateId();
      newNodes.push({
        id: childId,
        word,
        x: positions[index].x,
        y: positions[index].y,
        level: node.level + 1,
        parentId: node.id,
        isExpanded: false,
        angle: positions[index].angle,
      });

      newEdges.push({
        id: `edge-${childId}`,
        source: node.id,
        target: childId,
        level: node.level,
      });
    });

    const updatedNodes = state.nodes.map((n) =>
      n.id === nodeId ? { ...n, isExpanded: true } : n
    );

    const newState: MindMapState = {
      ...state,
      nodes: [...updatedNodes, ...newNodes],
      edges: [...state.edges, ...newEdges],
    };

    const withHistory = saveHistory(newState);
    set(withHistory);
  },

  deleteNode: (nodeId: string) => {
    const state = get();
    const nodeToDelete = state.nodes.find((n) => n.id === nodeId);
    if (!nodeToDelete) return;

    const nodesToDelete = new Set<string>();
    const edgesToDelete = new Set<string>();

    function collectDescendants(nodeId: string) {
      nodesToDelete.add(nodeId);
      const children = state.nodes.filter((n) => n.parentId === nodeId);
      children.forEach((child) => collectDescendants(child.id));
    }

    collectDescendants(nodeId);

    state.edges.forEach((edge) => {
      if (nodesToDelete.has(edge.source) || nodesToDelete.has(edge.target)) {
        edgesToDelete.add(edge.id);
      }
    });

    const remainingNodes = state.nodes.filter((n) => !nodesToDelete.has(n.id));
    const remainingEdges = state.edges.filter((e) => !edgesToDelete.has(e.id));

    if (nodeToDelete.parentId) {
      const siblingCount = remainingNodes.filter(
        (n) => n.parentId === nodeToDelete.parentId
      ).length;
      if (siblingCount === 0) {
        const parentIndex = remainingNodes.findIndex(
          (n) => n.id === nodeToDelete.parentId
        );
        if (parentIndex !== -1) {
          remainingNodes[parentIndex] = {
            ...remainingNodes[parentIndex],
            isExpanded: false,
          };
        }
      }
    }

    const newState: MindMapState = {
      ...state,
      nodes: remainingNodes,
      edges: remainingEdges,
      isInitialized: remainingNodes.length > 0,
    };

    const withHistory = saveHistory(newState);
    set(withHistory);
  },

  reset: () => {
    set({
      nodes: [],
      edges: [],
      history: [],
      historyIndex: -1,
      isInitialized: false,
    });
  },

  undo: () => {
    const state = get();
    if (state.historyIndex <= 0) return;

    const newIndex = state.historyIndex - 1;
    const entry = state.history[newIndex];

    set({
      ...state,
      nodes: JSON.parse(JSON.stringify(entry.nodes)),
      edges: JSON.parse(JSON.stringify(entry.edges)),
      historyIndex: newIndex,
      isInitialized: entry.nodes.length > 0,
    });
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;

    const newIndex = state.historyIndex + 1;
    const entry = state.history[newIndex];

    set({
      ...state,
      nodes: JSON.parse(JSON.stringify(entry.nodes)),
      edges: JSON.parse(JSON.stringify(entry.edges)),
      historyIndex: newIndex,
      isInitialized: entry.nodes.length > 0,
    });
  },

  canUndo: () => {
    return get().historyIndex > 0;
  },

  canRedo: () => {
    const state = get();
    return state.historyIndex < state.history.length - 1;
  },

  saveToLocal: () => {
    const state = get();
    const data = {
      nodes: state.nodes,
      edges: state.edges,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  loadFromLocal: () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return false;

    try {
      const data = JSON.parse(saved);
      if (data.nodes && data.nodes.length > 0) {
        const migratedNodes = data.nodes.map((n: any) => ({
          ...n,
          angle: n.angle ?? 0,
        }));
        set({
          nodes: migratedNodes,
          edges: data.edges || [],
          history: [{ nodes: migratedNodes, edges: data.edges || [] }],
          historyIndex: 0,
          isInitialized: true,
        });
        return true;
      }
    } catch (e) {
      console.error('Failed to load mind map data', e);
    }
    return false;
  },
}));
