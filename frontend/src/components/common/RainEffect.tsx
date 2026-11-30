import React, { useEffect, useRef } from 'react';

interface RainEffectProps {
  className?: string;
  dropCount?: number;
  speedMultiplier?: number;
  angleDeg?: number;
  color?: string; // Base theme color for the rain drops
}

interface Drop {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  width: number;
  layer: number; // 0: background (slow, soft), 1: mid, 2: foreground (faster, crisper)
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
}

export const RainEffect: React.FC<RainEffectProps> = ({
  className = "absolute inset-0 pointer-events-none z-0 overflow-hidden",
  dropCount = 65,
  speedMultiplier = 1.0,
  angleDeg = 12, // Slight natural angle
  color = "indigo",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Radians for diagonal fall
    const angleRad = (angleDeg * Math.PI) / 180;
    const sinAngle = Math.sin(angleRad);
    const cosAngle = Math.cos(angleRad);

    // Initialize raindrops across the canvas
    const drops: Drop[] = [];
    for (let i = 0; i < dropCount; i++) {
      const layer = Math.random() < 0.5 ? 0 : Math.random() < 0.75 ? 1 : 2;
      drops.push({
        x: Math.random() * (width + 200) - 100,
        y: Math.random() * height,
        length: layer === 0 ? 12 + Math.random() * 10 : layer === 1 ? 22 + Math.random() * 16 : 34 + Math.random() * 22,
        speed: (layer === 0 ? 4 + Math.random() * 2.5 : layer === 1 ? 7 + Math.random() * 3.5 : 11 + Math.random() * 4) * speedMultiplier,
        opacity: layer === 0 ? 0.12 + Math.random() * 0.12 : layer === 1 ? 0.22 + Math.random() * 0.15 : 0.35 + Math.random() * 0.25,
        width: layer === 0 ? 0.8 : layer === 1 ? 1.2 : 1.6,
        layer,
      });
    }

    const ripples: Ripple[] = [];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Render & update raindrops
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];

        // Gradient for a luminous light streak (transparent tail -> glowing head)
        const tailX = drop.x - drop.length * sinAngle;
        const tailY = drop.y - drop.length * cosAngle;

        const grad = ctx.createLinearGradient(tailX, tailY, drop.x, drop.y);
        
        if (color === "indigo") {
          grad.addColorStop(0, `rgba(99, 102, 241, 0)`);
          grad.addColorStop(0.7, `rgba(99, 102, 241, ${drop.opacity * 0.5})`);
          grad.addColorStop(1, `rgba(79, 70, 229, ${drop.opacity})`);
        } else {
          grad.addColorStop(0, `rgba(148, 163, 184, 0)`);
          grad.addColorStop(0.7, `rgba(99, 102, 241, ${drop.opacity * 0.5})`);
          grad.addColorStop(1, `rgba(30, 41, 59, ${drop.opacity})`);
        }

        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = drop.width;
        ctx.lineCap = 'round';
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(drop.x, drop.y);
        ctx.stroke();

        // Little bright glint at the head of foreground drops
        if (drop.layer === 2 && Math.random() < 0.2) {
          ctx.beginPath();
          ctx.arc(drop.x, drop.y, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${drop.opacity * 0.9})`;
          ctx.fill();
        }

        // Advance positions
        drop.x += drop.speed * sinAngle;
        drop.y += drop.speed * cosAngle;

        // When drop hits bottom or goes off-screen
        if (drop.y > height + 20 || drop.x > width + 100) {
          // Add a subtle ripple occasionally
          if (drop.layer > 0 && Math.random() < 0.35 && drop.y >= height) {
            ripples.push({
              x: drop.x,
              y: Math.min(drop.y, height - 2),
              radius: 1,
              maxRadius: 6 + Math.random() * 8,
              opacity: drop.opacity * 0.6,
            });
          }

          // Reset to top
          drop.y = -drop.length - Math.random() * 50;
          drop.x = Math.random() * (width + 150) - 80;
        }
      }

      // Render ripples
      for (let j = ripples.length - 1; j >= 0; j--) {
        const ripple = ripples[j];
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, ripple.radius * 1.8, ripple.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(99, 102, 241, ${ripple.opacity})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ripple.radius += 0.35;
        ripple.opacity -= 0.015;

        if (ripple.opacity <= 0 || ripple.radius >= ripple.maxRadius) {
          ripples.splice(j, 1);
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [dropCount, speedMultiplier, angleDeg, color]);

  return <canvas ref={canvasRef} className={className} />;
};
