import { useEffect, useRef } from 'react';

interface SignalPacket {
  axis: 'h' | 'v';
  pos: number;
  coord: number;
  length: number;
  speed: number;
  alpha: number;
}

export function SmokeParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const GRID_SIZE = 72;

    const createPacket = (axis: 'h' | 'v'): SignalPacket => {
      const cols = Math.max(4, Math.floor(width / GRID_SIZE));
      const rows = Math.max(4, Math.floor(height / GRID_SIZE));
      return {
        axis,
        pos: axis === 'h' ? Math.random() * width : Math.random() * height,
        coord:
          axis === 'h'
            ? (1 + Math.floor(Math.random() * Math.max(1, rows - 1))) * GRID_SIZE
            : (1 + Math.floor(Math.random() * Math.max(1, cols - 1))) * GRID_SIZE,
        length: 70 + Math.random() * 110,
        speed: (0.7 + Math.random() * 1.1) * (Math.random() > 0.5 ? 1 : -1),
        alpha: 0.14 + Math.random() * 0.18,
      };
    };

    const packets: SignalPacket[] = Array.from({ length: 14 }, (_, idx) =>
      createPacket(idx % 2 === 0 ? 'h' : 'v')
    );

    const readAccentRgb = () => {
      const styles = getComputedStyle(document.documentElement);
      const rgb = styles.getPropertyValue('--empire-accent-rgb').trim() || '239, 68, 68';
      const softRgb = styles.getPropertyValue('--empire-accent-soft-rgb').trim() || '220, 38, 38';
      return { rgb, softRgb };
    };

    let colors = readAccentRgb();
    let frameCounter = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let scanY = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      frameCounter += 1;
      if (frameCounter % 60 === 0) {
        colors = readAccentRgb();
      }

      // Subtle architectural data grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.024)';
      ctx.lineWidth = 1;
      for (let x = GRID_SIZE; x < width; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = GRID_SIZE; y < height; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Slow optical scan trace
      if (!prefersReduced) {
        scanY = (scanY + 0.55) % (height + 120);
        const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY);
        scanGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        scanGrad.addColorStop(0.85, `rgba(${colors.softRgb}, 0.035)`);
        scanGrad.addColorStop(1, `rgba(${colors.rgb}, 0.09)`);
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 60, width, 60);
      }

      // Animated signal trace pulses traveling along grid lines
      for (let i = 0; i < packets.length; i += 1) {
        const pkt = packets[i];
        if (!prefersReduced) {
          pkt.pos += pkt.speed;
          if (pkt.axis === 'h') {
            if (pkt.pos > width + pkt.length) pkt.pos = -pkt.length;
            if (pkt.pos < -pkt.length) pkt.pos = width + pkt.length;
          } else {
            if (pkt.pos > height + pkt.length) pkt.pos = -pkt.length;
            if (pkt.pos < -pkt.length) pkt.pos = height + pkt.length;
          }
        }

        if (pkt.axis === 'h') {
          const grad = ctx.createLinearGradient(pkt.pos, pkt.coord, pkt.pos + pkt.length, pkt.coord);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.5, `rgba(${colors.rgb}, ${pkt.alpha})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(pkt.pos, pkt.coord);
          ctx.lineTo(pkt.pos + pkt.length, pkt.coord);
          ctx.stroke();
        } else {
          const grad = ctx.createLinearGradient(pkt.coord, pkt.pos, pkt.coord, pkt.pos + pkt.length);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.5, `rgba(${colors.rgb}, ${pkt.alpha})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(pkt.coord, pkt.pos);
          ctx.lineTo(pkt.coord, pkt.pos + pkt.length);
          ctx.stroke();
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
