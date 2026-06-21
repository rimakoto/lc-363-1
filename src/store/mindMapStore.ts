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
const LEVEL_DISTANCE = 180;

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

function calculateChildPositions(
  parentX: number,
  parentY: number,
  count: number,
  level: number
): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];
  const distance = LEVEL_DISTANCE + level * 20;
  
  let startAngle = -Math.PI / 2 - (Math.PI * 0.6) / 2;
  const angleStep = (Math.PI * 1.2) / Math.max(count - 1, 1);
  
  if (count === 1) {
    startAngle = -Math.PI / 2;
  }
  
  for (let i = 0; i < count; i++) {
    const angle = startAngle + angleStep * i;
    const x = parentX + Math.cos(angle) * distance;
    const y = parentY + Math.sin(angle) * distance;
    positions.push({ x, y });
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
      isExpanded: false,
    };

    const state: MindMapState = {
      ...get(),
      nodes: [centerNode],
      edges: [],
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
    const positions = calculateChildPositions(node.x, node.y, childCount, node.level);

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
        set({
          nodes: data.nodes,
          edges: data.edges || [],
          history: [{ nodes: data.nodes, edges: data.edges || [] }],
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
