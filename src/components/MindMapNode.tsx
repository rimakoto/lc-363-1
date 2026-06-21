import React, { useState } from 'react';
import { X } from 'lucide-react';
import { MindMapNode as MindMapNodeType } from '@/types/mindmap';
import { getLevelColor } from '@/utils/colors';

interface MindMapNodeProps {
  node: MindMapNodeType;
  scale: number;
  onClick: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
}

export const MindMapNode: React.FC<MindMapNodeProps> = ({
  node,
  scale,
  onClick,
  onDelete,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const colors = getLevelColor(node.level);

  const fontSize = node.level === 0 ? 18 : node.level === 1 ? 15 : 13;
  const paddingX = node.level === 0 ? 24 : node.level === 1 ? 18 : 14;
  const paddingY = node.level === 0 ? 14 : node.level === 1 ? 10 : 8;
  const textWidth = node.word.length * fontSize * 0.6;
  const width = textWidth + paddingX * 2;
  const height = fontSize * 1.6 + paddingY * 2;
  const rx = height / 2;

  const glowSize = isHovered ? 20 : 12;
  const glowOpacity = isHovered ? 0.6 : 0.3;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick(node.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(node.id);
  };

  const filterId = `glow-${node.id}`;

  return (
    <g
      transform={`translate(${node.x - width / 2}, ${node.y - height / 2})`}
      style={{ cursor: 'pointer' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      className="node-group"
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={glowSize} result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient
          id={`grad-${node.id}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor={colors.glow} />
          <stop offset="100%" stopColor={colors.primary} />
        </linearGradient>
      </defs>

      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={rx}
        fill={`url(#grad-${node.id})`}
        filter={`url(#${filterId})`}
        style={{
          transition: 'all 0.3s ease',
          transform: isHovered ? 'scale(1.05)' : 'scale(1)',
          transformOrigin: 'center',
          opacity: glowOpacity + 0.4,
        }}
      />

      <rect
        x={1.5}
        y={1.5}
        width={width - 3}
        height={height - 3}
        rx={rx - 1.5}
        fill="rgba(15, 23, 42, 0.85)"
        stroke={colors.primary}
        strokeWidth={2}
        style={{
          transition: 'all 0.3s ease',
        }}
      />

      <text
        x={width / 2}
        y={height / 2 + fontSize * 0.35}
        textAnchor="middle"
        fill={colors.light}
        fontSize={fontSize}
        fontWeight={node.level === 0 ? 700 : 600}
        style={{
          transition: 'all 0.3s ease',
          userSelect: 'none',
        }}
      >
        {node.word}
      </text>

      {isHovered && node.level > 0 && (
        <g
          transform={`translate(${width - 10}, -10)`}
          onClick={handleDelete}
          style={{ cursor: 'pointer' }}
        >
          <circle
            cx={0}
            cy={0}
            r={10}
            fill="#ef4444"
            style={{
              filter: 'drop-shadow(0 2px 4px rgba(239, 68, 68, 0.5))',
            }}
          />
          <path
            d={`M -4 -4 L 4 4 M -4 4 L 4 -4`}
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      )}

      {!node.isExpanded && isHovered && (
        <g transform={`translate(${width - 8}, ${height / 2})`}>
          <circle
            cx={0}
            cy={0}
            r={8}
            fill={colors.primary}
            style={{
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          />
          <text
            x={0}
            y={3}
            textAnchor="middle"
            fill="white"
            fontSize={12}
            fontWeight="bold"
          >
            +
          </text>
        </g>
      )}
    </g>
  );
};
