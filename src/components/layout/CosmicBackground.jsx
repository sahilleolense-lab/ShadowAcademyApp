import React, { useEffect, useRef, useMemo } from "react";
import { useLocation } from "react-router-dom";

// Sphere-specific psychedelic palette overrides
const PSYCHEDELIC_THEMES = {
  "/": {
    name: "Physical Energy",
    palette: [
      { r: 124, g: 58, b: 237 },  // Electric Violet
      { r: 236, g: 72, b: 153 },  // Neon Magenta
      { r: 0, g: 240, b: 255 },    // Laser Cyan
      { r: 16, g: 185, b: 129 },   // Cyber Emerald
      { r: 245, g: 158, b: 11 },   // Solar Gold
    ],
    mandalaColor: "rgba(0, 240, 255, 0.12)",
    accentAura: "rgba(124, 58, 237, 0.4)",
    glowSecondary: "rgba(236, 72, 153, 0.35)",
  },
  "/finance": {
    name: "Financial Energy",
    palette: [
      { r: 16, g: 185, b: 129 },   // Heart Emerald
      { r: 5, g: 150, b: 105 },    // Deep Jade
      { r: 0, g: 240, b: 255 },    // Laser Cyan
      { r: 245, g: 158, b: 11 },   // Sovereign Gold
      { r: 147, g: 51, b: 234 },   // Mystic Purple
    ],
    mandalaColor: "rgba(16, 185, 129, 0.18)",
    accentAura: "rgba(16, 185, 129, 0.45)",
    glowSecondary: "rgba(245, 158, 11, 0.35)",
  },
  "/physical": {
    name: "Physical Energy",
    palette: [
      { r: 239, g: 68, b: 68 },
      { r: 249, g: 115, b: 22 },
      { r: 220, g: 38, b: 38 },
      { r: 244, g: 63, b: 94 },
      { r: 245, g: 158, b: 11 },
    ],
    mandalaColor: "rgba(239, 68, 68, 0.18)",
    accentAura: "rgba(239, 68, 68, 0.4)",
    glowSecondary: "rgba(249, 115, 22, 0.35)",
  },
  "/academic": {
    name: "Academic Energy",
    palette: [
      { r: 59, g: 130, b: 246 },
      { r: 0, g: 240, b: 255 },
      { r: 139, g: 92, b: 246 },
      { r: 37, g: 99, b: 235 },
      { r: 16, g: 185, b: 129 },
    ],
    mandalaColor: "rgba(0, 240, 255, 0.18)",
    accentAura: "rgba(59, 130, 246, 0.4)",
    glowSecondary: "rgba(0, 240, 255, 0.35)",
  },
  "/shadow": {
    name: "Shadow Energy",
    palette: [
      { r: 139, g: 92, b: 246 },
      { r: 236, g: 72, b: 153 },
      { r: 88, g: 28, b: 135 },
      { r: 76, g: 29, b: 149 },
      { r: 0, g: 240, b: 255 },
    ],
    mandalaColor: "rgba(139, 92, 246, 0.2)",
    accentAura: "rgba(139, 92, 246, 0.45)",
    glowSecondary: "rgba(236, 72, 153, 0.35)",
  },
  "/spiritual": {
    name: "Spiritual Energy",
    palette: [
      { r: 236, g: 72, b: 153 },
      { r: 168, g: 85, b: 247 },
      { r: 217, g: 70, b: 239 },
      { r: 0, g: 240, b: 255 },
      { r: 245, g: 158, b: 11 },
    ],
    mandalaColor: "rgba(236, 72, 153, 0.2)",
    accentAura: "rgba(236, 72, 153, 0.45)",
    glowSecondary: "rgba(168, 85, 247, 0.35)",
  },
};

export default function CosmicBackground() {
  const canvasRef = useRef(null);
  const location = useLocation();

  const activeTheme = useMemo(() => {
    return PSYCHEDELIC_THEMES[location.pathname] || PSYCHEDELIC_THEMES["/"];
  }, [location.pathname]);

  const themeRef = useRef(activeTheme);
  themeRef.current = activeTheme;

  // Track mouse coordinates for interactive psychedelic flow
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;

      document.documentElement.style.setProperty("--mouse-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${e.clientY}px`);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Multi-layered psychedelic particles
    const particleCount = 140;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 2.4 + 0.8,
      alpha: Math.random() * 0.85 + 0.15,
      pulseSpeed: Math.random() * 0.025 + 0.008,
      colorIndex: Math.floor(Math.random() * 5),
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeed: (Math.random() - 0.5) * 0.015,
    }));

    // Cosmic shooting stars
    const shootingStars = [];
    let lastStarTime = Date.now();

    let time = 0;

    const render = () => {
      time += 0.012;

      // Deep cosmic dark base
      ctx.fillStyle = "#030611";
      ctx.fillRect(0, 0, width, height);

      const theme = themeRef.current;
      const palette = theme.palette;
      const mouse = mouseRef.current;

      // -------------------------------------------------------------
      // 1. PSYCHEDELIC FLUID PLASMA WAVE OVERLAY
      // -------------------------------------------------------------
      const plasmaCols = 4;
      for (let i = 0; i < plasmaCols; i++) {
        const color = palette[i % palette.length];
        const cx = (width * (i + 1)) / (plasmaCols + 1) + Math.sin(time * 0.8 + i) * 120;
        const cy = height * 0.45 + Math.cos(time * 0.6 + i * 1.5) * 140;
        const r = Math.min(width, height) * (0.45 + Math.sin(time + i) * 0.08);

        const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        radial.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.22)`);
        radial.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, 0.08)`);
        radial.addColorStop(1, "transparent");

        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, width, height);
      }

      // -------------------------------------------------------------
      // 2. SACRED GEOMETRY / PSYCHEDELIC MANDALA (Center-Right Bridge)
      // -------------------------------------------------------------
      const mandalaX = width * 0.65;
      const mandalaY = height * 0.42;
      const baseRadius = Math.min(width, height) * 0.28;
      const ringCount = 5;

      ctx.save();
      ctx.translate(mandalaX, mandalaY);
      ctx.rotate(time * 0.08);

      for (let r = 1; r <= ringCount; r++) {
        const currentR = (baseRadius / ringCount) * r;
        ctx.beginPath();
        ctx.arc(0, 0, currentR, 0, Math.PI * 2);
        ctx.strokeStyle = theme.mandalaColor;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Hexagram / 12-petaled petal geometry
        const petals = 12;
        for (let p = 0; p < petals; p++) {
          const angle = (Math.PI * 2 / petals) * p + (r % 2 === 0 ? time * 0.05 : -time * 0.05);
          const px = Math.cos(angle) * currentR;
          const py = Math.sin(angle) * currentR;

          ctx.beginPath();
          ctx.arc(px, py, currentR * 0.35, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${palette[r % palette.length].r}, ${palette[r % palette.length].g}, ${palette[r % palette.length].b}, 0.06)`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      ctx.restore();

      // -------------------------------------------------------------
      // 3. SHOOTING STARS / METEORS
      // -------------------------------------------------------------
      if (Date.now() - lastStarTime > 3200 && Math.random() < 0.05) {
        shootingStars.push({
          x: Math.random() * (width * 0.7),
          y: Math.random() * (height * 0.35),
          length: Math.random() * 110 + 60,
          speed: Math.random() * 12 + 14,
          angle: Math.PI / 4 + (Math.random() - 0.5) * 0.2,
          opacity: 1,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
        lastStarTime = Date.now();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        star.x += Math.cos(star.angle) * star.speed;
        star.y += Math.sin(star.angle) * star.speed;
        star.opacity -= 0.024;

        if (star.opacity <= 0 || star.x > width || star.y > height) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = star.x - Math.cos(star.angle) * star.length;
        const tailY = star.y - Math.sin(star.angle) * star.length;

        const grad = ctx.createLinearGradient(tailX, tailY, star.x, star.y);
        grad.addColorStop(0, `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, 0)`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${star.opacity * 0.95})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(star.x, star.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(star.x, star.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgb(${star.color.r}, ${star.color.g}, ${star.color.b})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // -------------------------------------------------------------
      // 4. LIVING PARTICLES & LUMINOUS CONSTELLATIONS
      // -------------------------------------------------------------
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Interactive mouse gravity
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150 && dist > 0) {
            const force = (150 - dist) / 150;
            p.x += (dx / dist) * force * 2.2;
            p.y += (dy / dist) * force * 2.2;
          }
        }

        p.alpha += p.pulseSpeed;
        if (p.alpha > 0.95 || p.alpha < 0.2) p.pulseSpeed = -p.pulseSpeed;

        const c = palette[p.colorIndex % palette.length];

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${p.alpha})`;

        if (p.radius > 1.4) {
          ctx.shadowBlur = 12;
          ctx.shadowColor = `rgb(${c.r}, ${c.g}, ${c.b})`;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw iridescent connection filaments
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 80) {
            const filamentAlpha = (1 - dist / 80) * 0.18;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${filamentAlpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div style={styles.container}>
      {/* Dynamic Psychedelic HTML5 Canvas */}
      <canvas ref={canvasRef} style={styles.canvas} />

      {/* High-Definition Psychedelic Nebula Fluid Aurora 1 */}
      <div
        className="psychedelic-orb psychedelic-orb-magenta"
        style={{ background: `radial-gradient(circle, ${activeTheme.accentAura} 0%, transparent 70%)` }}
      />

      {/* High-Definition Psychedelic Nebula Fluid Aurora 2 */}
      <div
        className="psychedelic-orb psychedelic-orb-cyan"
        style={{ background: `radial-gradient(circle, ${activeTheme.glowSecondary} 0%, transparent 70%)` }}
      />

      {/* High-Definition Psychedelic Nebula Fluid Aurora 3 */}
      <div
        className="psychedelic-orb psychedelic-orb-emerald"
        style={{ background: "radial-gradient(circle, rgba(16, 185, 129, 0.35) 0%, transparent 70%)" }}
      />

      {/* Ambient sacred holographic cyber grid */}
      <div className="ambient-hologram-grid" />

      {/* Interactive cursor luminous spotlight */}
      <div className="cursor-spotlight-overlay" />
    </div>
  );
}

const styles = {
  container: {
    position: "fixed",
    inset: 0,
    zIndex: 0,
    pointerEvents: "none",
    overflow: "hidden",
    background: "#030611",
  },
  canvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
};
