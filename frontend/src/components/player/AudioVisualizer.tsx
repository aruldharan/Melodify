import { useEffect, useRef } from "react";
import { usePlayer } from "@/context/PlayerContext";

interface Props {
  isPlaying: boolean;
  variant?: "bars" | "wave" | "ring";
  size?: "xs" | "sm" | "md" | "lg";
}

export default function AudioVisualizer({ isPlaying, variant = "bars", size = "md" }: Props) {
  const { analyserNode } = usePlayer();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const barsRef = useRef<number[]>(Array(size === "xs" ? 24 : 48).fill(0));
  const phaseRef = useRef(0);

  const dimensions = size === "xs" ? { w: 80, h: 20 } : size === "sm" ? { w: 200, h: 40 } : size === "lg" ? { w: 400, h: 100 } : { w: 320, h: 60 };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fixed buffers for analyser data
    const bufferLength = analyserNode?.frequencyBinCount || 0;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (analyserNode && isPlaying) {
        analyserNode.getByteFrequencyData(dataArray);
      }

      if (variant === "wave") {
        drawWave(ctx, w, h, dataArray);
      } else if (variant === "ring") {
        drawRing(ctx, w, h, dataArray);
      } else {
        drawBars(ctx, w, h, dataArray);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    const getThemeColors = () => {
      const style = getComputedStyle(document.documentElement);
      return {
        p: `hsl(${style.getPropertyValue('--primary').trim()})`,
        s: `hsl(${style.getPropertyValue('--secondary').trim()})`,
        a: `hsl(${style.getPropertyValue('--accent').trim()})`
      };
    };

    const drawBars = (ctx: CanvasRenderingContext2D, w: number, h: number, data: Uint8Array) => {
      const bars = barsRef.current;
      const barW = w / bars.length - 1.5;
      const { p, s, a } = getThemeColors();

      for (let i = 0; i < bars.length; i++) {
        let target = 0;
        if (isPlaying) {
          if (analyserNode) {
            const idx = Math.floor((i / bars.length) * (data.length / 2));
            target = data[idx] / 255;
          } else {
            target = Math.sin(Date.now() * 0.003 + i * 0.4) * 0.3 + 0.5 + Math.random() * 0.2;
          }
          bars[i] += (target - bars[i]) * 0.2;
        } else {
          bars[i] *= 0.92;
        }

        const barH = Math.max(2, bars[i] * h * 0.85);
        const x = i * (barW + 1.5);
        const gradient = ctx.createLinearGradient(x, h, x, h - barH);
        gradient.addColorStop(0, p);
        gradient.addColorStop(0.5, s);
        gradient.addColorStop(1, a);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, h - barH, barW, barH, barW / 2);
        ctx.fill();
      }
    };

    const drawWave = (ctx: CanvasRenderingContext2D, w: number, h: number, data: Uint8Array) => {
      phaseRef.current += isPlaying ? 0.04 : 0.005;
      const intensity = analyserNode ? (data.reduce((a, b) => a + b, 0) / data.length / 255) : 1;
      const colors = getThemeColors();
      const themeList = [colors.p, colors.s, colors.a];

      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        const amp = (isPlaying ? (12 - layer * 3) : (2 - layer * 0.5)) * (0.5 + intensity);
        const freq = 0.02 + layer * 0.008;
        const alpha = 0.6 - layer * 0.15;

        for (let x = 0; x <= w; x++) {
          const y = h / 2 + Math.sin(x * freq + phaseRef.current + layer * 1.2) * amp +
            Math.sin(x * freq * 2.3 + phaseRef.current * 1.5) * amp * 0.3;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = themeList[layer];
        ctx.lineWidth = 2.5 - layer * 0.5;
        ctx.globalAlpha = alpha;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawRing = (ctx: CanvasRenderingContext2D, w: number, h: number, data: Uint8Array) => {
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) / 2 - 8;
      const bars = barsRef.current;
      const count = bars.length;
      const { p, s } = getThemeColors();
      phaseRef.current += isPlaying ? 0.01 : 0.002;

      for (let i = 0; i < count; i++) {
        let target = 0;
        if (isPlaying) {
          if (analyserNode) {
            const idx = Math.floor((i / count) * (data.length / 2));
            target = data[idx] / 255;
          } else {
            target = Math.sin(Date.now() * 0.002 + i * 0.3) * 0.4 + 0.5 + Math.random() * 0.15;
          }
          bars[i] += (target - bars[i]) * 0.15;
        } else {
          bars[i] *= 0.95;
        }

        const angle = (i / count) * Math.PI * 2 + phaseRef.current;
        const barLen = Math.max(3, bars[i] * 25);
        const x1 = cx + Math.cos(angle) * radius;
        const y1 = cy + Math.sin(angle) * radius;
        const x2 = cx + Math.cos(angle) * (radius + barLen);
        const y2 = cy + Math.sin(angle) * (radius + barLen);

        ctx.strokeStyle = i % 2 === 0 ? p : s;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [isPlaying, variant, dimensions, analyserNode]);

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.w}
      height={dimensions.h}
      className="opacity-90"
      style={{ width: dimensions.w, height: dimensions.h }}
    />
  );
}
