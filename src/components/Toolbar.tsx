import React from 'react';
import {
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  Save,
  Upload,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { useMindMapStore } from '@/store/mindMapStore';
import { exportAsImage } from '@/utils/exportImage';

interface ToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onZoomIn,
  onZoomOut,
  onResetView,
}) => {
  const {
    nodes,
    edges,
    isInitialized,
    historyIndex,
    history,
    undo,
    redo,
    reset,
    saveToLocal,
    loadFromLocal,
  } = useMindMapStore();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleExport = async () => {
    await exportAsImage(nodes, edges, 'mindmap');
  };

  const handleSave = () => {
    saveToLocal();
    alert('联想图已保存到本地！');
  };

  const handleLoad = () => {
    const success = loadFromLocal();
    if (success) {
      alert('联想图已加载！');
    } else {
      alert('没有找到保存的数据');
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置吗？所有内容将被清除。')) {
      reset();
    }
  };

  const ToolButton: React.FC<{
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    disabled?: boolean;
  }> = ({ icon, label, onClick, disabled }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex flex-col items-center justify-center gap-1 p-2 rounded-lg
        transition-all duration-200 min-w-12
        ${disabled
          ? 'text-white/20 cursor-not-allowed'
          : 'text-white/70 hover:text-white hover:bg-white/10 hover:scale-105 active:scale-95'
        }
      `}
      title={label}
    >
      {icon}
      <span className="text-[10px] whitespace-nowrap">{label}</span>
    </button>
  );

  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20">
      <div
        className="
          flex items-center gap-0.5 px-2 py-1.5 rounded-xl
          bg-slate-900/80 backdrop-blur-xl border border-white/10
          shadow-2xl shadow-black/30
        "
      >
        <ToolButton
          icon={<Undo2 size={18} />}
          label="撤销"
          onClick={undo}
          disabled={!isInitialized || !canUndo}
        />
        <ToolButton
          icon={<Redo2 size={18} />}
          label="重做"
          onClick={redo}
          disabled={!isInitialized || !canRedo}
        />

        <div className="w-px h-8 bg-white/10 mx-0.5" />

        <ToolButton
          icon={<ZoomOut size={18} />}
          label="缩小"
          onClick={onZoomOut}
          disabled={!isInitialized}
        />
        <ToolButton
          icon={<Maximize2 size={18} />}
          label="复位"
          onClick={onResetView}
          disabled={!isInitialized}
        />
        <ToolButton
          icon={<ZoomIn size={18} />}
          label="放大"
          onClick={onZoomIn}
          disabled={!isInitialized}
        />

        <div className="w-px h-8 bg-white/10 mx-0.5" />

        <ToolButton
          icon={<Save size={18} />}
          label="保存"
          onClick={handleSave}
          disabled={!isInitialized}
        />
        <ToolButton
          icon={<Upload size={18} />}
          label="加载"
          onClick={handleLoad}
        />

        <div className="w-px h-8 bg-white/10 mx-0.5" />

        <ToolButton
          icon={<Download size={18} />}
          label="导出"
          onClick={handleExport}
          disabled={!isInitialized}
        />
        <ToolButton
          icon={<RotateCcw size={18} />}
          label="重置"
          onClick={handleReset}
          disabled={!isInitialized}
        />
      </div>
    </div>
  );
};
