import { useRef, useCallback } from 'react';
import { Toolbar } from '@/components/Toolbar';
import { MindMapCanvas } from '@/components/MindMapCanvas';
import { CoreInput } from '@/components/CoreInput';
import { usePanZoom } from '@/hooks/usePanZoom';

function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const {
    panZoom,
    handleMouseDown,
    resetView,
    zoomIn,
    zoomOut,
  } = usePanZoom(canvasRef as React.RefObject<HTMLDivElement>);

  const handleZoomIn = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const event = new WheelEvent('wheel', {
        deltaY: -100,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      });
      canvasRef.current?.dispatchEvent(event);
    }
    zoomIn();
  }, [zoomIn]);

  const handleZoomOut = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const event = new WheelEvent('wheel', {
        deltaY: 100,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      });
      canvasRef.current?.dispatchEvent(event);
    }
    zoomOut();
  }, [zoomOut]);

  const handleResetView = useCallback(() => {
    resetView();
  }, [resetView]);

  return (
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden">
      <div
        className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 20% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(168, 85, 247, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(236, 72, 153, 0.08) 0%, transparent 60%)
          `,
        }}
      />

      <div
        ref={containerRef}
        id="mindmap-container"
        className="relative w-full h-full"
      >
        <Toolbar
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
        />

        <div ref={canvasRef} className="absolute inset-0">
          <MindMapCanvas panZoom={panZoom} onMouseDown={handleMouseDown} />
        </div>

        <CoreInput />
      </div>

      <div className="absolute bottom-6 left-6 text-white/30 text-sm z-20">
        <p>鼠标拖拽移动 · 滚轮缩放 · 点击节点展开</p>
      </div>
    </div>
  );
}

export default Home;
