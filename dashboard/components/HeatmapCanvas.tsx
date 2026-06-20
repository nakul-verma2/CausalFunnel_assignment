'use client';
import { useEffect, useRef } from 'react';
import { ClickPoint } from '../lib/api';

interface Props {
  points: ClickPoint[];
}

const RADIUS = 40;

export default function HeatmapCanvas({ points }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const densityMap = new Map<string, number>();
    const cellSize = RADIUS / 2;
    points.forEach(({ x_pct, y_pct }) => {
      const cx = Math.floor((x_pct * width) / cellSize);
      const cy = Math.floor((y_pct * height) / cellSize);
      const key = `${cx},${cy}`;
      densityMap.set(key, (densityMap.get(key) || 0) + 1);
    });
    const maxDensity = Math.max(...Array.from(densityMap.values()), 1);

    points.forEach(({ x_pct, y_pct }) => {
      const px = x_pct * width;
      const py = y_pct * height;
      const cx = Math.floor(px / cellSize);
      const cy = Math.floor(py / cellSize);
      const key = `${cx},${cy}`;
      const density = densityMap.get(key) || 1;
      const intensity = Math.min(density / maxDensity, 1);

      const gradient = ctx.createRadialGradient(px, py, 0, px, py, RADIUS);
      gradient.addColorStop(0, `rgba(255, 50, 50, ${0.6 * intensity + 0.2})`);
      gradient.addColorStop(0.4, `rgba(255, 140, 0, ${0.4 * intensity})`);
      gradient.addColorStop(0.7, `rgba(255, 200, 0, ${0.2 * intensity})`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, RADIUS, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [points]);

  return (
    <div
      ref={containerRef}
      className="heatmap-wrap"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}
    >
      <canvas ref={canvasRef} className="heatmap-canvas" />
      {points.length === 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 12,
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ fontSize: 40 }}>🔥</div>
          <p style={{ fontSize: 14 }}>No click data yet for this URL</p>
        </div>
      )}
    </div>
  );
}
