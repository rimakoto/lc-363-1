import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { useMindMapStore } from '@/store/mindMapStore';
import { MindMapNode } from './MindMapNode';
import { MindMapEdges } from './MindMapEdges';
import { PanZoomState } from '@/types/mindmap';

interface MindMapCanvasProps {
  panZoom: PanZoomState;
  onMouseDown: (e: React.MouseEvent) => void;
}

export interface MindMapCanvasRef {
  getSvgElement: () => SVGSVGElement | null;
}

export const MindMapCanvas = forwardRef<MindMapCanvasRef, MindMapCanvasProps>(
  ({ panZoom, onMouseDown }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const { nodes, edges, isInitialized, expandNode, deleteNode } = useMindMapStore();

    const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });

    useImperativeHandle(ref, () => ({
      getSvgElement: () => svgRef.current,
    }));

    useEffect(() => {
      const updateSize = () => {
        if (containerRef.current) {
          const w = containerRef.current.clientWidth;
          const h = containerRef.current.clientHeight;
          setContainerSize({ width: w, height: h });
        }
      };

      updateSize();
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }, []);

    const handleNodeClick = (nodeId: string) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (node && !node.isExpanded) {
        expandNode(nodeId);
      }
    };

    const handleDeleteNode = (nodeId: string) => {
      deleteNode(nodeId);
    };

    const viewWidth = containerSize.width / panZoom.scale;
    const viewHeight = containerSize.height / panZoom.scale;
    const viewX = -viewWidth / 2 - panZoom.x / panZoom.scale;
    const viewY = -viewHeight / 2 - panZoom.y / panZoom.scale;

    const viewBox = `${viewX} ${viewY} ${viewWidth} ${viewHeight}`;

    const gridRange = Math.max(viewWidth, viewHeight) * 2;

    if (!isInitialized || nodes.length === 0) {
      return null;
    }

    return (
      <div
        ref={containerRef}
        className="absolute inset-0 cursor-grab overflow-hidden"
        onMouseDown={onMouseDown}
      >
        <svg
          ref={svgRef}
          id="mindmap-svg"
          width="100%"
          height="100%"
          viewBox={viewBox}
          style={{ display: 'block' }}
        >
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="1"
              />
            </pattern>
            <pattern
              id="grid-large"
              width="200"
              height="200"
              patternUnits="userSpaceOnUse"
            >
              <rect width="200" height="200" fill="url(#grid)" />
              <path
                d="M 200 0 L 0 0 0 200"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect
            x={-gridRange}
            y={-gridRange}
            width={gridRange * 2}
            height={gridRange * 2}
            fill="url(#grid-large)"
          />

          <MindMapEdges edges={edges} nodes={nodes} />

          {nodes.map((node) => (
            <MindMapNode
              key={node.id}
              node={node}
              scale={panZoom.scale}
              onClick={handleNodeClick}
              onDelete={handleDeleteNode}
            />
          ))}
        </svg>
      </div>
    );
  }
);

MindMapCanvas.displayName = 'MindMapCanvas';
