import React from 'react';
import { MindMapEdge, MindMapNode } from '@/types/mindmap';
import { getLevelColor } from '@/utils/colors';

interface MindMapEdgesProps {
  edges: MindMapEdge[];
  nodes: MindMapNode[];
}

export const MindMapEdges: React.FC<MindMapEdgesProps> = ({ edges, nodes }) => {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const getBezierPath = (
    source: MindMapNode,
    target: MindMapNode
  ): string => {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const controlOffset = distance * 0.4;
    const midX = (source.x + target.x) / 2;
    const midY = (source.y + target.y) / 2;

    const perpX = -dy / distance * controlOffset * 0.3;
    const perpY = dx / distance * controlOffset * 0.3;

    const cp1x = source.x + dx * 0.3 + perpX;
    const cp1y = source.y + dy * 0.3 + perpY;
    const cp2x = source.x + dx * 0.7 - perpX;
    const cp2y = source.y + dy * 0.7 - perpY;

    return `M ${source.x} ${source.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${target.x} ${target.y}`;
  };

  return (
    <g className="edges-layer">
      <defs>
        {edges.map((edge) => {
          const colors = getLevelColor(edge.level);
          return (
            <linearGradient
              key={`edge-grad-${edge.id}`}
              id={`edge-gradient-${edge.id}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor={colors.primary} stopOpacity="0.8" />
              <stop offset="100%" stopColor={colors.glow} stopOpacity="0.6" />
            </linearGradient>
          );
        })}
        <filter id="edge-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {edges.map((edge) => {
        const sourceNode = nodeMap.get(edge.source);
        const targetNode = nodeMap.get(edge.target);
        if (!sourceNode || !targetNode) return null;

        const path = getBezierPath(sourceNode, targetNode);

        return (
          <path
            key={edge.id}
            d={path}
            fill="none"
            stroke={`url(#edge-gradient-${edge.id})`}
            strokeWidth={2}
            strokeLinecap="round"
            filter="url(#edge-glow)"
            style={{
              strokeDasharray: '1000',
              strokeDashoffset: '1000',
              animation: 'drawLine 0.8s ease forwards',
            }}
          />
        );
      })}
    </g>
  );
};
