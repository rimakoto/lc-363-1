import { useState, useRef, useCallback, useEffect } from 'react';
import { PanZoomState } from '@/types/mindmap';

interface UsePanZoomOptions {
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
}

export function usePanZoom(
  containerRef: React.RefObject<HTMLDivElement>,
  options: UsePanZoomOptions = {}
) {
  const { minScale = 0.2, maxScale = 3, scaleStep = 0.1 } = options;

  const [panZoom, setPanZoom] = useState<PanZoomState>({
    x: 0,
    y: 0,
    scale: 1,
  });

  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -scaleStep : scaleStep;

      setPanZoom((prev) => {
        const newScale = Math.min(maxScale, Math.max(minScale, prev.scale + delta));
        if (newScale === prev.scale) return prev;

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return prev;

        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const scaleChange = newScale / prev.scale;
        const newX = mouseX - (mouseX - prev.x) * scaleChange;
        const newY = mouseY - (mouseY - prev.y) * scaleChange;

        return { x: newX, y: newY, scale: newScale };
      });
    },
    [minScale, maxScale, scaleStep, containerRef]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      isDragging.current = true;
      lastPos.current = { x: e.clientX, y: e.clientY };
      if (containerRef.current) {
        containerRef.current.style.cursor = 'grabbing';
      }
    },
    [containerRef]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging.current) return;

      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;

      setPanZoom((prev) => ({
        ...prev,
        x: prev.x + dx,
        y: prev.y + dy,
      }));

      lastPos.current = { x: e.clientX, y: e.clientY };
    },
    []
  );

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab';
    }
  }, [containerRef]);

  const resetView = useCallback(() => {
    setPanZoom({ x: 0, y: 0, scale: 1 });
  }, []);

  const zoomIn = useCallback(() => {
    setPanZoom((prev) => ({
      ...prev,
      scale: Math.min(maxScale, prev.scale + scaleStep * 2),
    }));
  }, [maxScale, scaleStep]);

  const zoomOut = useCallback(() => {
    setPanZoom((prev) => ({
      ...prev,
      scale: Math.max(minScale, prev.scale - scaleStep * 2),
    }));
  }, [minScale, scaleStep]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [containerRef, handleWheel, handleMouseMove, handleMouseUp]);

  return {
    panZoom,
    setPanZoom,
    handleMouseDown,
    resetView,
    zoomIn,
    zoomOut,
  };
}
