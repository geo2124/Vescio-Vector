import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Line, Circle, Arrow, Text, Image, Rect, Group } from 'react-konva';
import { MousePointer, Pencil, Eraser, MoveRight, Trash2, Download, ArrowRight, Zap, Triangle, X, Circle as CircleIcon, Minus, Edit2 } from 'lucide-react';
import Konva from 'konva';
import { jsPDF } from 'jspdf';

interface LineData {
  points: number[];
  color: string;
  strokeWidth: number;
  tool: 'pen' | 'eraser' | 'arrow' | 'screen' | 'handoff' | 'cone' | 'playerX' | 'playerO';
}

interface TacticalBoardProps {
  initialLines?: any;
  onChange?: (lines: any) => void;
  readOnly?: boolean;
  sport?: 'football' | 'basketball' | 'martial_arts';
  isDarkMode?: boolean;
}

export const TacticalBoard: React.FC<TacticalBoardProps> = ({ 
  initialLines = {}, 
  onChange, 
  readOnly = false,
  sport: rawSport = 'football',
  isDarkMode = false
}) => {
  const sport = (rawSport || 'football').toLowerCase().trim() as any;
  const [allLines, setAllLines] = useState<Record<string, LineData[]>>(() => {
    if (initialLines && Array.isArray(initialLines)) {
      return { 'full_1': initialLines };
    }
    if (initialLines && typeof initialLines === 'object' && !Array.isArray(initialLines)) {
      return initialLines;
    }
    return {};
  });
  const [tool, setTool] = useState<'pen' | 'eraser' | 'arrow' | 'screen' | 'handoff' | 'cone' | 'playerX' | 'playerO'>('pen');
  const [color, setColor] = useState('#ef4444');
  const [dimensions, setDimensions] = useState({ width: 0, height: 350 });
  const [courtType, setCourtType] = useState<'full' | 'half' | 'diagram'>('full');
  const [page, setPage] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDrawing = useRef(false);

  // Current view key
  const viewKey = `${courtType}_${page}`;
  const lines = allLines[viewKey] || [];

  useEffect(() => {
    const checkSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, [courtType, sport, page]);

  const handleMouseDown = (e: any) => {
    if (readOnly) return;
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    isDrawing.current = true;
    
    const newLine: LineData = { 
      tool, 
      color, 
      strokeWidth: tool === 'eraser' ? 20 : 3, 
      points: [pos.x, pos.y] 
    };

    const updatedLines = [...lines, newLine];
    const newAllLines = { ...allLines, [viewKey]: updatedLines };
    setAllLines(newAllLines);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current || readOnly) return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    
    const currentLines = [...lines];
    const lastLine = { ...currentLines[currentLines.length - 1] };
    
    if (tool === 'arrow' || tool === 'screen' || tool === 'handoff') {
       if (lastLine.points.length > 2) {
          lastLine.points = [lastLine.points[0], lastLine.points[1], point.x, point.y];
       } else {
          lastLine.points = lastLine.points.concat([point.x, point.y]);
       }
    } else if (tool === 'cone' || tool === 'playerX' || tool === 'playerO') {
       // Stamps just follow the mouse until up, but they are single point usually
       lastLine.points = [point.x, point.y];
    } else {
       lastLine.points = lastLine.points.concat([point.x, point.y]);
    }
    
    currentLines[currentLines.length - 1] = lastLine;
    setAllLines({ ...allLines, [viewKey]: currentLines });
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
    if (onChange) onChange(allLines);
  };

  const clearBoard = () => {
    const newAllLines = { ...allLines, [viewKey]: [] };
    setAllLines(newAllLines);
    if (onChange) onChange(newAllLines);
  };

  const stageRef = useRef<any>(null);
  const [bgImageFull, setBgImageFull] = useState<HTMLImageElement | null>(null);
  const [bgImageHalf, setBgImageHalf] = useState<HTMLImageElement | null>(null);
  const [bgImageDiagram, setBgImageDiagram] = useState<HTMLImageElement | null>(null);

  const getContainParams = (img: HTMLImageElement | null, containerW: number, containerH: number, scaleFactor: number = 1.0) => {
    if (!img || !img.naturalWidth || !img.naturalHeight) {
      // Use a default ratio if image not loaded yet - Basketball court is roughly 1.88:1 or 0.94:1
      const defaultRatio = courtType === 'full' ? 1.88 : 0.94;
      const useW = containerW * scaleFactor;
      const useH = (containerW / defaultRatio) * scaleFactor;
      if (useH <= containerH) {
        return { x: (containerW - useW) / 2, y: (containerH - useH) / 2, width: useW, height: useH };
      } else {
        const useH2 = containerH * scaleFactor;
        const useW2 = (containerH * defaultRatio) * scaleFactor;
        return { x: (containerW - useW2) / 2, y: (containerH - useH2) / 2, width: useW2, height: useH2 };
      }
    }
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const containerRatio = containerW / containerH;
    
    if (imgRatio > containerRatio) {
      const renderW = containerW * scaleFactor;
      const renderH = (containerW / imgRatio) * scaleFactor;
      return {
        x: (containerW - renderW) / 2,
        y: (containerH - renderH) / 2,
        width: renderW,
        height: renderH
      };
    } else {
      const renderH = containerH * scaleFactor;
      const renderW = (containerH * imgRatio) * scaleFactor;
      return {
        x: (containerW - renderW) / 2,
        y: (containerH - renderH) / 2,
        width: renderW,
        height: renderH
      };
    }
  };

  useEffect(() => {
    const fullSvg = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA5NDAgNTAwJz48cmVjdCB3aWR0aD0nOTQwJyBoZWlnaHQ9JzUwMCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48bGluZSB4MT0nNDcwJyB5MT0nMCcgeDI9JzQ3MCcgeTI9JzUwMCcgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48Y2lyY2xlIGN4PSc0NzAnIGN5PScyNTAnIHI9JzIwJyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxjaXJjbGUgY3g9JzQ3MCcgY3k9JzI1MCcgcj0nNjAnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PHJlY3QgeD0nMCcgeT0nMTcwJyB3aWR0aD0nMTkwJyBoZWlnaHQ9JzE2MCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48cmVjdCB4PScwJyB5PScxOTAnIHdpZHRoPScxOTAnIGhlaWdodD0nMTIwJyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxwYXRoIGQ9J00gMTkwLDE5MCBBIDYwLDYwIDAgMCwxIDE5MCwzMTAnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PHBhdGggZD0nTSAxOTAsMzEwIEEgNjAsNjAgMCAwLDEgMTkwLDE5MCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnIHN0cm9rZS1kYXNoYXJyYXk9JzgsOCcvPjxyZWN0IHg9Jzc1MCcgeT0nMTcwJyB3aWR0aD0nMTkwJyBoZWlnaHQ9JzE2MCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48cmVjdCB4PSc3NTAnIHk9JzE5MCcgd2lkdGg9JzE5MCcgaGVpZ2h0PScxMjAnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PHBhdGggZD0nTSA3NTAsMzEwIEEgNjAsNjAgMCAwLDEgNzUwLDE5MCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48cGF0aCBkPSdNIDc1MCwxOTAgQSA2MCw2MCAwIDAsMSA3NTAsMzEwJyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcgc3Ryb2tlLWRhc2hhcnJheT0nOCw4Jy8+PGxpbmUgeDE9JzAnIHkxPSczNicgeDI9JzE0MCcgeTI9JzM2JyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxsaW5lIHgxPScwJyB5MT0nNDY0JyB4Mj0nMTQwJyB5Mj0nNDY0JyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxwYXRoIGQ9J00gMTQwLDM2IEEgMjM4LDIzOCAwIDAsMSAxNDAsNDY0JyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxsaW5lIHgxPSc5NDAnIHkxPSczNicgeDI9JzgwMCcgeTI9JzM2JyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxsaW5lIHgxPSc5NDAnIHkxPSc0NjQnIHgyPSc4MDAnIHkyPSc0NjQnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PHBhdGggZD0nTSA4MDAsNDY0IEEgMjM4LDIzOCAwIDAsMSA4MDAsMzYnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PGxpbmUgeDE9JzQwJyB5MT0nMjIwJyB4Mj0nNDAnIHkyPScyODAnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PGNpcmNsZSBjeD0nNTUnIGN5PScyNTAnIHI9JzE1JyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjwvc3ZnPg==";
    const halfSvg = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA0NzAgNTAwJz48cmVjdCB3aWR0aD0nNDcwJyBoZWlnaHQ9JzUwMCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48cGF0aCBkPSdNIDQ3MCwyMzAgQSAyMCwyMCAwIDAsMCA0NzAsMjcwJyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxwYXRoIGQ9J00gNDcwLDE5MCBBIDYwLDYwIDAgMCwwIDQ3MCwzMTAnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PHJlY3QgeD0nMCcgeT0nMTcwJyB3aWR0aD0nMTkwJyBoZWlnaHQ9JzE2MCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48cmVjdCB4PScwJyB5PScxOTAnIHdpZHRoPScxOTAnIGhlaWdodD0nMTIwJyBmaWxsPSdub25lJyBzdHJva2U9JyMzMzMzMzMnIHN0cm9rZS13aWR0aD0nNCcvPjxwYXRoIGQ9J00gMTkwLDE5MCBBIDYwLDYwIDAgMCwxIDE5MCwzMTAnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PHBhdGggZD0nTSAxOTAsMzEwIEEgNjAsNjAgMCAwLDEgMTkwLDE5MCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnIHN0cm9rZS1kYXNoYXJyYXk9JzgsOCcvPjxsaW5lIHgxPScwJyB5MT0nMzYnIHgyPScxNDAnIHkyPSczNicgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48bGluZSB4MT0nMCcgeTE9JzQ2NCcgeDI9JzE0MCcgeTI9JzQ2NCcgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48cGF0aCBkPSdNIDE0MCwzNiBBIDIzOCwyMzggMCAwLDEgMTQwLDQ2NCcgZmlsbD0nbm9uZScgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48bGluZSB4MT0nNDAnIHkxPScyMjAnIHgyPSc0MCcgeTI9JzI4MCcgc3Ryb2tlPScjMzMzMzMzJyBzdHJva2Utd2lkdGg9JzQnLz48Y2lyY2xlIGN4PSc1NScgY3k9JzI1MCcgcj0nMTUnIGZpbGw9J25vbmUnIHN0cm9rZT0nIzMzMzMzMycgc3Ryb2tlLXdpZHRoPSc0Jy8+PC9zdmc+";
    const diagramSvg = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MDAgOTAwIiB3aWR0aD0iOTAwIiBoZWlnaHQ9IjkwMCI+CiAgPHJlY3Qgd2lkdGg9IjkwMCIgaGVpZ2h0PSI5MDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0ibm9uZSIvPgogICAgPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDAsIDQwKSBzY2FsZSgwLjQ4LCAwLjQ4KSI+CiAgICAgIDxyZWN0IHdpZHRoPSI1MDAiIGhlaWdodD0iNDcwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cmVjdCB4PSIxNzAiIHk9IjAiIHdpZHRoPSIxNjAiIGhlaWdodD0iMTkwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cGF0aCBkPSJNIDE3MCwxOTAgQSA4MCw4MCAwIDAsMCAzMzAsMTkwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8Y2lyY2xlIGN4PSIyNTAiIGN5PSI1MyIgcj0iMTUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSIyMjAiIHkxPSI0MCIgeDI9IjI4MCIgeTI9IjQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iMzYiIHkxPSIwIiB4Mj0iMzYiIHkyPSIxNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSI0NjQiIHkxPSIwIiB4Mj0iNDY0IiB5Mj0iMTQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cGF0aCBkPSJNIDM2LDE0MCBBIDIzOCwyMzggMCAwLDAgNDY0LDE0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHRleHQgeD0iMjUiIHk9IjQ0NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSI0MCIgZmlsbD0iIzMzMyI+MTwvdGV4dD4KICAgIDwvZz4KICAKICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDMyMCwgNDApIHNjYWxlKDAuNDgsIDAuNDgpIj4KICAgICAgPHJlY3Qgd2lkdGg9IjUwMCIgaGVpZ2h0PSI0NzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxyZWN0IHg9IjE3MCIgeT0iMCIgd2lkdGg9IjE2MCIgaGVpZ2h0PSIxOTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxwYXRoIGQ9Ik0gMTcwLDE5MCBBIDgwLDgwIDAgMCwwIDMzMCwxOTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxjaXJjbGUgY3g9IjI1MCIgY3k9IjUzIiByPSIxNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjIyMCIgeTE9IjQwIiB4Mj0iMjgwIiB5Mj0iNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSIzNiIgeTE9IjAiIHgyPSIzNiIgeTI9IjE0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjQ2NCIgeTE9IjAiIHgyPSI0NjQiIHkyPSIxNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxwYXRoIGQ9Ik0gMzYsMTQwIEEgMjM4LDIzOCAwIDAsMCA0NjQsMTQwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8dGV4dCB4PSIyNSIgeT0iNDQ1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LXNpemU9IjQwIiBmaWxsPSIjMzMzIj4yPC90ZXh0PgogICAgPC9nPgogIAogICAgPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNjAwLCA0MCkgc2NhbGUoMC40OCwgMC40OCkiPgogICAgICA8cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjQ3MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHJlY3QgeD0iMTcwIiB5PSIwIiB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHBhdGggZD0iTSAxNzAsMTkwIEEgODAsODAgMCAwLDAgMzMwLDE5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGNpcmNsZSBjeD0iMjUwIiBjeT0iNTMiIHI9IjE1IiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iMjIwIiB5MT0iNDAiIHgyPSIyODAiIHkyPSI0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjM2IiB5MT0iMCIgeDI9IjM2IiB5Mj0iMTQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iNDY0IiB5MT0iMCIgeDI9IjQ2NCIgeTI9IjE0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHBhdGggZD0iTSAzNiwxNDAgQSAyMzgsMjM4IDAgMCwwIDQ2NCwxNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDx0ZXh0IHg9IjI1IiB5PSI0NDUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZvbnQtc2l6ZT0iNDAiIGZpbGw9IiMzMzMiPjM8L3RleHQ+CiAgICA8L2c+CiAgCiAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0MCwgMzA1LjYpIHNjYWxlKDAuNDgsIDAuNDgpIj4KICAgICAgPHJlY3Qgd2lkdGg9IjUwMCIgaGVpZ2h0PSI0NzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxyZWN0IHg9IjE3MCIgeT0iMCIgd2lkdGg9IjE2MCIgaGVpZ2h0PSIxOTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxwYXRoIGQ9Ik0gMTcwLDE5MCBBIDgwLDgwIDAgMCwwIDMzMCwxOTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxjaXJjbGUgY3g9IjI1MCIgY3k9IjUzIiByPSIxNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjIyMCIgeTE9IjQwIiB4Mj0iMjgwIiB5Mj0iNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSIzNiIgeTE9IjAiIHgyPSIzNiIgeTI9IjE0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjQ2NCIgeTE9IjAiIHgyPSI0NjQiIHkyPSIxNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxwYXRoIGQ9Ik0gMzYsMTQwIEEgMjM4LDIzOCAwIDAsMCA0NjQsMTQwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8dGV4dCB4PSIyNSIgeT0iNDQ1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LXNpemU9IjQwIiBmaWxsPSIjMzMzIj40PC90ZXh0PgogICAgPC9nPgogIAogICAgPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMzIwLCAzMDUuNikgc2NhbGUoMC40OCwgMC40OCkiPgogICAgICA8cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjQ3MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHJlY3QgeD0iMTcwIiB5PSIwIiB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHBhdGggZD0iTSAxNzAsMTkwIEEgODAsODAgMCAwLDAgMzMwLDE5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGNpcmNsZSBjeD0iMjUwIiBjeT0iNTMiIHI9IjE1IiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iMjIwIiB5MT0iNDAiIHgyPSIyODAiIHkyPSI0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjM2IiB5MT0iMCIgeDI9IjM2IiB5Mj0iMTQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iNDY0IiB5MT0iMCIgeDI9IjQ2NCIgeTI9IjE0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHBhdGggZD0iTSAzNiwxNDAgQSAyMzgsMjM4IDAgMCwwIDQ2NCwxNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDx0ZXh0IHg9IjI1IiB5PSI0NDUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZvbnQtc2l6ZT0iNDAiIGZpbGw9IiMzMzMiPjU8L3RleHQ+CiAgICA8L2c+CiAgCiAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2MDAsIDMwNS42KSBzY2FsZSgwLjQ4LCAwLjQ4KSI+CiAgICAgIDxyZWN0IHdpZHRoPSI1MDAiIGhlaWdodD0iNDcwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cmVjdCB4PSIxNzAiIHk9IjAiIHdpZHRoPSIxNjAiIGhlaWdodD0iMTkwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cGF0aCBkPSJNIDE3MCwxOTAgQSA4MCw4MCAwIDAsMCAzMzAsMTkwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8Y2lyY2xlIGN4PSIyNTAiIGN5PSI1MyIgcj0iMTUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSIyMjAiIHkxPSI0MCIgeDI9IjI4MCIgeTI9IjQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iMzYiIHkxPSIwIiB4Mj0iMzYiIHkyPSIxNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSI0NjQiIHkxPSIwIiB4Mj0iNDY0IiB5Mj0iMTQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cGF0aCBkPSJNIDM2LDE0MCBBIDIzOCwyMzggMCAwLDAgNDY0LDE0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHRleHQgeD0iMjUiIHk9IjQ0NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSI0MCIgZmlsbD0iIzMzMyI+NjwvdGV4dD4KICAgIDwvZz4KICAKICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQwLCA1NzEuMikgc2NhbGUoMC40OCwgMC40OCkiPgogICAgICA8cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjQ3MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHJlY3QgeD0iMTcwIiB5PSIwIiB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHBhdGggZD0iTSAxNzAsMTkwIEEgODAsODAgMCAwLDAgMzMwLDE5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGNpcmNsZSBjeD0iMjUwIiBjeT0iNTMiIHI9IjE1IiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iMjIwIiB5MT0iNDAiIHgyPSIyODAiIHkyPSI0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjM2IiB5MT0iMCIgeDI9IjM2IiB5Mj0iMTQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iNDY0IiB5MT0iMCIgeDI9IjQ2NCIgeTI9IjE0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHBhdGggZD0iTSAzNiwxNDAgQSAyMzgsMjM4IDAgMCwwIDQ2NCwxNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDx0ZXh0IHg9IjI1IiB5PSI0NDUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZvbnQtc2l6ZT0iNDAiIGZpbGw9IiMzMzMiPjc8L3RleHQ+CiAgICA8L2c+CiAgCiAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzMjAsIDU3MS4yKSBzY2FsZSgwLjQ4LCAwLjQ4KSI+CiAgICAgIDxyZWN0IHdpZHRoPSI1MDAiIGhlaWdodD0iNDcwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cmVjdCB4PSIxNzAiIHk9IjAiIHdpZHRoPSIxNjAiIGhlaWdodD0iMTkwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cGF0aCBkPSJNIDE3MCwxOTAgQSA4MCw4MCAwIDAsMCAzMzAsMTkwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8Y2lyY2xlIGN4PSIyNTAiIGN5PSI1MyIgcj0iMTUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSIyMjAiIHkxPSI0MCIgeDI9IjI4MCIgeTI9IjQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8bGluZSB4MT0iMzYiIHkxPSIwIiB4Mj0iMzYiIHkyPSIxNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSI0NjQiIHkxPSIwIiB4Mj0iNDY0IiB5Mj0iMTQwIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8cGF0aCBkPSJNIDM2LDE0MCBBIDIzOCwyMzggMCAwLDAgNDY0LDE0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPHRleHQgeD0iMjUiIHk9IjQ0NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSI0MCIgZmlsbD0iIzMzMyI+ODwvdGV4dD4KICAgIDwvZz4KICAKICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwMCwgNTcxLjIpIHNjYWxlKDAuNDgsIDAuNDgpIj4KICAgICAgPHJlY3Qgd2lkdGg9IjUwMCIgaGVpZ2h0PSI0NzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxyZWN0IHg9IjE3MCIgeT0iMCIgd2lkdGg9IjE2MCIgaGVpZ2h0PSIxOTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxwYXRoIGQ9Ik0gMTcwLDE5MCBBIDgwLDgwIDAgMCwwIDMzMCwxOTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxjaXJjbGUgY3g9IjI1MCIgY3k9IjUzIiByPSIxNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjIyMCIgeTE9IjQwIiB4Mj0iMjgwIiB5Mj0iNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxsaW5lIHgxPSIzNiIgeTE9IjAiIHgyPSIzNiIgeTI9IjE0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjQiLz4KICAgICAgPGxpbmUgeDE9IjQ2NCIgeTE9IjAiIHgyPSI0NjQiIHkyPSIxNDAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSI0Ii8+CiAgICAgIDxwYXRoIGQ9Ik0gMzYsMTQwIEEgMjM4LDIzOCAwIDAsMCA0NjQsMTQwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iNCIvPgogICAgICA8dGV4dCB4PSIyNSIgeT0iNDQ1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LXNpemU9IjQwIiBmaWxsPSIjMzMzIj45PC90ZXh0PgogICAgPC9nPgogIDwvc3ZnPg==";

    const full = new window.Image();
    full.src = fullSvg;
    full.onload = () => setBgImageFull(full);

    const half = new window.Image();
    half.src = halfSvg;
    half.onload = () => setBgImageHalf(half);

    const diagram = new window.Image();
    diagram.src = diagramSvg;
    diagram.onload = () => setBgImageDiagram(diagram);
  }, []);

  const downloadPDF = async () => {
    if (!stageRef.current) return;
    
    try {
      // For PDF, we want a white background for the whole page if there's no sport background
      const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
      
      const pdf = new jsPDF({
        orientation: dimensions.width > dimensions.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [dimensions.width, dimensions.height]
      });
      
      // Add a background color to the PDF if needed
      const bgColor = sport === 'football' ? '#34a853' : (isDarkMode ? '#09090b' : '#ffffff');
      pdf.setFillColor(bgColor);
      pdf.rect(0, 0, dimensions.width, dimensions.height, 'F');

      pdf.addImage(uri, 'PNG', 0, 0, dimensions.width, dimensions.height);
      pdf.save(`tactical-board-${sport}-${courtType}-${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center gap-2 p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
        {!readOnly && (
          <>
            <button 
              onClick={() => setTool('pen')} 
              className={`p-2 rounded-md transition-colors ${tool === 'pen' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
              title="Pen"
            ><Pencil size={16} /></button>
            <button 
              onClick={() => setTool('arrow')} 
              className={`p-2 rounded-md transition-colors ${tool === 'arrow' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
              title="Drive/Pass Arrow"
            ><MoveRight size={16} /></button>
            
            {sport === 'basketball' && (
              <>
                <button 
                  onClick={() => setTool('screen')} 
                  className={`p-2 rounded-md transition-colors flex items-center justify-center font-bold text-sm ${tool === 'screen' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  title="Screen"
                >
                  <div className="w-4 h-4 border-t-2 border-x-2 border-current rounded-t-sm" style={{ borderColor: tool === 'screen' ? color : 'inherit' }} />
                </button>
                <button 
                  onClick={() => setTool('handoff')} 
                  className={`p-2 rounded-md transition-colors flex flex-col items-center justify-center ${tool === 'handoff' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  title="Handoff/Dribble"
                >
                  <div className="w-4 border-t-2 border-dashed border-current" style={{ borderColor: tool === 'handoff' ? color : 'inherit' }} />
                  <MoveRight size={10} style={{ color: tool === 'handoff' ? color : 'inherit' }} />
                </button>
                <div className="w-px h-6 bg-zinc-300 dark:bg-zinc-700 mx-1"></div>
                <button 
                  onClick={() => setTool('playerX')} 
                  className={`p-2 rounded-md transition-colors font-bold text-sm ${tool === 'playerX' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  title="Player X"
                >X</button>
                <button 
                  onClick={() => setTool('playerO')} 
                  className={`p-2 rounded-md transition-colors font-bold text-sm ${tool === 'playerO' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  title="Player O"
                >O</button>
                <button 
                  onClick={() => setTool('cone')} 
                  className={`p-2 rounded-md transition-colors flex items-center justify-center ${tool === 'cone' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                  title="Cone"
                >
                  <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px]" style={{ borderBottomColor: tool === 'cone' ? color : 'inherit' }} />
                </button>
              </>
            )}

            <button 
              onClick={() => setTool('eraser')} 
              className={`p-2 rounded-md transition-colors ${tool === 'eraser' ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
              title="Eraser"
            ><Eraser size={16} /></button>
            <div className="w-px h-6 bg-zinc-300 dark:bg-zinc-700 mx-1"></div>
            {['#ef4444', '#3b82f6', '#10b981', '#000000', '#ffffff'].map(c => (
              <button 
                key={c}
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full border-2 ${color === c ? 'border-zinc-400 dark:border-zinc-500 scale-110' : 'border-transparent hover:scale-105'} transition-all`}
                style={{ backgroundColor: c }}
              />
            ))}
            <div className="flex-1"></div>
          </>
        )}
        {readOnly && <div className="flex-1 px-2 text-xs font-medium text-zinc-500 italic">View Mode</div>}
        <button 
          onClick={downloadPDF} 
          className="p-2 text-zinc-500 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors"
          title="Download PDF"
        ><Download size={16} /></button>
        {!readOnly && (
          <button 
            onClick={clearBoard} 
            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
            title="Clear Board"
          ><Trash2 size={16} /></button>
        )}
      </div>

      <div className="flex items-center justify-between">
        {sport === 'basketball' && (
          <div className="flex gap-1">
            <button 
              onClick={() => setCourtType('full')}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${courtType === 'full' ? 'bg-orange-500 text-white shadow-sm' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}
            >Full Court</button>
            <button 
              onClick={() => setCourtType('half')}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${courtType === 'half' ? 'bg-orange-500 text-white shadow-sm' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}
            >Half Court</button>
            <button 
              onClick={() => setCourtType('diagram')}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${courtType === 'diagram' ? 'bg-orange-500 text-white shadow-sm' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}
            >Diagram (9)</button>
          </div>
        )}
        
        {courtType === 'diagram' && (
          <div className="flex items-center gap-1 flex-wrap max-w-[200px]">
             {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(p => (
               <button 
                key={p}
                onClick={() => setPage(p)}
                className={`w-6 h-6 flex items-center justify-center rounded text-[10px] font-bold ${page === p ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}
               >
                 {p}
               </button>
             ))}
          </div>
        )}
      </div>

      <div 
         ref={containerRef} 
         className="w-full rounded-xl overflow-hidden relative cursor-crosshair touch-none"
         style={{ 
           aspectRatio: courtType === 'diagram' ? '3/4' : 
                        sport === 'basketball' ? (courtType === 'half' ? '0.94/1' : '1.87/1') : 
                        sport === 'football' ? '1.5/1' : '1.77/1',
           backgroundColor: sport === 'football' ? '#34a853' : 
                            sport === 'martial_arts' ? (isDarkMode ? '#18181b' : '#f4f4f5') :
                            (isDarkMode ? '#09090b' : '#ffffff'),
           border: `1px solid ${isDarkMode ? '#27272a' : '#e4e4e7'}`,
         }}
      >
        <Stage
          ref={stageRef}
          width={dimensions.width}
          height={dimensions.height}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          onTouchStart={(e) => { e.evt.preventDefault(); handleMouseDown(e); }}
          onTouchMove={(e) => { e.evt.preventDefault(); handleMouseMove(e); }}
          onTouchEnd={handleMouseUp}
        >
          <Layer>
            {/* Background Layer */}
            {sport === 'football' && (
              <>
                <Rect
                   width={dimensions.width}
                   height={dimensions.height}
                   fill="#34a853"
                />
                {Array.from({ length: 15 }).map((_, i) => (
                  <Rect 
                    key={i}
                    x={(dimensions.width / 15) * i}
                    width={1}
                    height={dimensions.height}
                    fill="rgba(255,255,255,0.1)"
                  />
                ))}
              </>
            )}
            
            {sport === 'basketball' && (
              <>
                 {courtType === 'full' && bgImageFull && (
                   <Image 
                     image={bgImageFull}
                     {...getContainParams(bgImageFull, dimensions.width, dimensions.height)}
                     opacity={0.6}
                     filters={isDarkMode ? [Konva.Filters.Invert] : []}
                     ref={(node) => {
                        if (node && isDarkMode) {
                          node.cache();
                        } else if (node) {
                          node.clearCache();
                        }
                     }}
                   />
                )}
                {courtType === 'half' && bgImageHalf && (
                   <Image 
                     image={bgImageHalf}
                     {...getContainParams(bgImageHalf, dimensions.width, dimensions.height, 0.7)}
                     opacity={0.6}
                     filters={isDarkMode ? [Konva.Filters.Invert] : []}
                     ref={(node) => {
                        if (node && isDarkMode) {
                          node.cache();
                        } else if (node) {
                          node.clearCache();
                        }
                     }}
                   />
                )}
                {courtType === 'diagram' && bgImageDiagram && (
                   <Group>
                      {Array.from({ length: 9 }).map((_, i) => {
                        const row = Math.floor(i / 3);
                        const col = i % 3;
                        const w = dimensions.width / 3;
                        const h = dimensions.height / 3;
                        return (
                          <Group key={i} x={col * w} y={row * h}>
                            <Rect 
                              width={w} 
                              height={h} 
                              stroke={isDarkMode ? '#27272a' : '#e4e4e7'}
                              fill={isDarkMode ? '#09090b' : 'white'}
                            />
                            <Image 
                              image={bgImageHalf}
                              {...getContainParams(bgImageHalf, w, h, 0.7)}
                              opacity={0.4}
                              filters={isDarkMode ? [Konva.Filters.Invert] : []}
                              ref={(node) => {
                                if (node && isDarkMode) {
                                  node.cache();
                                } else if (node) {
                                  node.clearCache();
                                }
                              }}
                            />
                            <Text 
                              text={String(((page - 1) * 9) + i + 1)}
                              fontSize={14}
                              fontStyle="bold"
                              x={8}
                              y={8}
                              fill={isDarkMode ? '#a1a1aa' : '#52525b'}
                            />
                          </Group>
                        );
                      })}
                   </Group>
                )}
              </>
            )}

            {sport === 'martial_arts' && (
              <Group>
                <Circle 
                  x={dimensions.width / 2}
                  y={dimensions.height / 2}
                  radius={80}
                  stroke="#ef4444"
                  strokeWidth={8}
                  opacity={0.3}
                />
                <Rect 
                  x={dimensions.width / 2 - 120}
                  y={dimensions.height / 2 - 120}
                  width={240}
                  height={240}
                  stroke={isDarkMode ? 'white' : '#18181b'}
                  strokeWidth={4}
                  opacity={0.3}
                />
              </Group>
            )}
          </Layer>

          <Layer>
            {lines.map((line, i) => {
              if (line.tool === 'arrow' || line.tool === 'handoff') {
                return (
                  <Arrow
                    key={i}
                    points={line.points}
                    stroke={line.color}
                    fill={line.color}
                    strokeWidth={line.strokeWidth}
                    tension={0}
                    lineCap="round"
                    lineJoin="round"
                    draggable={false}
                    pointerLength={10}
                    pointerWidth={10}
                    dash={line.tool === 'handoff' ? [5, 5] : undefined}
                  />
                )
              }
              if (line.tool === 'screen') {
                // Draw a simple line with a T-bar at the end
                const p = line.points;
                if (p.length < 4) return null;
                const x1 = p[0], y1 = p[1], x2 = p[2], y2 = p[3];
                const dx = x2 - x1;
                const dy = y2 - y1;
                const len = Math.sqrt(dx * dx + dy * dy);
                if (len === 0) return null;
                
                const ux = dx / len;
                const uy = dy / len;
                const vx = -uy; // Perpendicular vector
                const vy = ux;
                
                const barLen = 10;
                const bx1 = x2 + vx * barLen;
                const by1 = y2 + vy * barLen;
                const bx2 = x2 - vx * barLen;
                const by2 = y2 - vy * barLen;

                return (
                  <Group key={i}>
                    <Line
                      points={[x1, y1, x2, y2]}
                      stroke={line.color}
                      strokeWidth={line.strokeWidth}
                    />
                    <Line
                      points={[bx1, by1, bx2, by2]}
                      stroke={line.color}
                      strokeWidth={line.strokeWidth}
                    />
                  </Group>
                );
              }
              if (line.tool === 'playerX' || line.tool === 'playerO' || line.tool === 'cone') {
                const x = line.points[0];
                const y = line.points[1];
                if (line.tool === 'cone') {
                   return (
                     <Line
                       key={i}
                       points={[x, y-10, x-8, y+6, x+8, y+6]}
                       closed
                       fill={line.color}
                       stroke={line.color}
                       strokeWidth={1}
                     />
                   );
                }
                return (
                  <Text
                    key={i}
                    x={x - 8}
                    y={y - 8}
                    text={line.tool === 'playerX' ? 'X' : 'O'}
                    fontSize={20}
                    fontStyle="bold"
                    fill={line.color}
                  />
                );
              }
              return (
                <Line
                  key={i}
                  points={line.points}
                  stroke={line.color}
                  strokeWidth={line.strokeWidth}
                  tension={line.tool === 'pen' ? 0.5 : 0}
                  lineCap="round"
                  lineJoin="round"
                  draggable={false}
                  globalCompositeOperation={
                    line.tool === 'eraser' ? 'destination-out' : 'source-over'
                  }
                />
              )
            })}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};
