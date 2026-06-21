import { MindMapNode, MindMapEdge } from '@/types/mindmap';
import { getLevelColor } from './colors';

export async function exportAsImage(
  nodes: MindMapNode[],
  edges: MindMapEdge[],
  filename: string = 'mindmap'
): Promise<void> {
  if (nodes.length === 0) return;

  const padding = 100;
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  nodes.forEach((node) => {
    const textWidth = node.word.length * 15;
    const nodeWidth = textWidth + 48;
    const nodeHeight = 50;
    minX = Math.min(minX, node.x - nodeWidth / 2);
    minY = Math.min(minY, node.y - nodeHeight / 2);
    maxX = Math.max(maxX, node.x + nodeWidth / 2);
    maxY = Math.max(maxY, node.y + nodeHeight / 2);
  });

  const width = maxX - minX + padding * 2;
  const height = maxY - minY + padding * 2;
  const offsetX = -minX + padding;
  const offsetY = -minY + padding;

  const svgContent = generateSvgContent(nodes, edges, width, height, offsetX, offsetY);

  const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(scale, scale);

    const gradient = ctx.createRadialGradient(
      width * 0.2,
      height * 0.2,
      0,
      width * 0.5,
      height * 0.5,
      Math.max(width, height)
    );
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.drawImage(img, 0, 0);

    URL.revokeObjectURL(url);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.download = `${filename}-${Date.now()}.png`;
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, 'image/png');
  };

  img.src = url;
}

function generateSvgContent(
  nodes: MindMapNode[],
  edges: MindMapEdge[],
  width: number,
  height: number,
  offsetX: number,
  offsetY: number
): string {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  let edgesSvg = '';
  edges.forEach((edge) => {
    const source = nodeMap.get(edge.source);
    const target = nodeMap.get(edge.target);
    if (!source || !target) return;

    const colors = getLevelColor(edge.level);
    const sx = source.x + offsetX;
    const sy = source.y + offsetY;
    const tx = target.x + offsetX;
    const ty = target.y + offsetY;

    const dx = tx - sx;
    const dy = ty - sy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const midX = (sx + tx) / 2;
    const midY = (sy + ty) / 2;
    const perpX = -dy / distance * distance * 0.1;
    const perpY = dx / distance * distance * 0.1;

    const cp1x = sx + dx * 0.3 + perpX;
    const cp1y = sy + dy * 0.3 + perpY;
    const cp2x = sx + dx * 0.7 - perpX;
    const cp2y = sy + dy * 0.7 - perpY;

    const gradId = `grad-${edge.id}`;

    edgesSvg += `
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${colors.primary}" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="${colors.glow}" stop-opacity="0.6"/>
        </linearGradient>
        <filter id="glow-${edge.id}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M ${sx} ${sy} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${tx} ${ty}" 
            fill="none" 
            stroke="url(#${gradId})" 
            stroke-width="2" 
            stroke-linecap="round"
            filter="url(#glow-${edge.id})"/>
    `;
  });

  let nodesSvg = '';
  nodes.forEach((node) => {
    const colors = getLevelColor(node.level);
    const fontSize = node.level === 0 ? 18 : node.level === 1 ? 15 : 13;
    const paddingX = node.level === 0 ? 24 : node.level === 1 ? 18 : 14;
    const paddingY = node.level === 0 ? 14 : node.level === 1 ? 10 : 8;
    const textWidth = node.word.length * fontSize * 0.6;
    const nodeWidth = textWidth + paddingX * 2;
    const nodeHeight = fontSize * 1.6 + paddingY * 2;
    const rx = nodeHeight / 2;

    const x = node.x + offsetX - nodeWidth / 2;
    const y = node.y + offsetY - nodeHeight / 2;

    const filterId = `node-glow-${node.id}`;
    const gradId = `node-grad-${node.id}`;

    nodesSvg += `
      <defs>
        <filter id="${filterId}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colors.glow}"/>
          <stop offset="100%" stop-color="${colors.primary}"/>
        </linearGradient>
      </defs>
      <g>
        <rect x="${x}" y="${y}" width="${nodeWidth}" height="${nodeHeight}" rx="${rx}" 
              fill="url(#${gradId})" filter="url(#${filterId})" opacity="0.7"/>
        <rect x="${x + 1.5}" y="${y + 1.5}" width="${nodeWidth - 3}" height="${nodeHeight - 3}" 
              rx="${rx - 1.5}" fill="rgba(15, 23, 42, 0.85)" stroke="${colors.primary}" stroke-width="2"/>
        <text x="${node.x + offsetX}" y="${node.y + offsetY + fontSize * 0.35}" 
              text-anchor="middle" fill="${colors.light}" font-size="${fontSize}" 
              font-weight="${node.level === 0 ? 700 : 600}" font-family="-apple-system, BlinkMacSystemFont, sans-serif">
          ${node.word}
        </text>
      </g>
    `;
  });

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      ${edgesSvg}
      ${nodesSvg}
    </svg>
  `;
}
