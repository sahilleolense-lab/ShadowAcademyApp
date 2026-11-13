import React, { useEffect, useRef, useMemo } from "react";
import { useLocation } from "react-router-dom";

// Sphere-specific ambient atmospheric themes
const SPHERE_THEMES = {
  "/": {
    id: "cockpit",
    name: "Master Cockpit",
    aurora1: "rgba(124, 58, 237, 0.22)",
    aurora2: "rgba(0, 240, 255, 0.16)",
    aurora3: "rgba(79, 70, 229, 0.14)",
    particleRgb: "168, 85, 247",
    dustRgb: "0, 240, 255",
    accentColor: "#00f0ff",
    hasShootingStars: true,
  },
  "/finance": {
    id: "finance",
    name: "Financial Energy",
    aurora1: "rgba(16, 185, 129, 0.26)",
    aurora2: "rgba(5, 150, 105, 0.18)",
    aurora3: "rgba(0, 240, 255, 0.15)",
    particleRgb: "16, 185, 129",
    dustRgb: "245, 158, 11", // Gold wealth spores
    accentColor: "#10b981",
    hasMatrixDust: true,
  },
  "/physical": {
    id: "physical",
    name: "Physical Energy",
    aurora1: "rgba(239, 68, 68, 0.24)",
    aurora2: "rgba(185, 28, 28, 0.16)",
    aurora3: "rgba(249, 115, 22, 0.14)",
    particleRgb: "239, 68, 68",
    dustRgb: "252, 165, 165",
    accentColor: "#ef4444",
  },
  "/environmental": {
    id: "environmental",
    name: "Environmental Energy",
    aurora1: "rgba(249, 115, 22, 0.24)",
    aurora2: "rgba(194, 65, 12, 0.18)",
    aurora3: "rgba(234, 179, 8, 0.14)",
    particleRgb: "249, 115, 22",
    dustRgb: "253, 186, 116",
    accentColor: "#f97316",
  },
  "/family": {
    id: "family",
    name: "Family Energy",
    aurora1: "rgba(234, 179, 8, 0.24)",
    aurora2: "rgba(202, 138, 4, 0.16)",
    aurora3: "rgba(245, 158, 11, 0.14)",
    particleRgb: "234, 179, 8",
    dustRgb: "254, 240, 138",
    accentColor: "#eab308",
  },
  "/academic": {
    id: "academic",
    name: "Academic Energy",
    aurora1: "rgba(59, 130, 246, 0.24)",
    aurora2: "rgba(29, 78, 216, 0.18)",
    aurora3: "rgba(0, 240, 255, 0.14)",
    particleRgb: "59, 130, 246",
    dustRgb: "147, 197, 253",
    accentColor: "#3b82f6",
  },
  "/shadow": {
    id: "shadow",
    name: "Shadow Energy",
    aurora1: "rgba(139, 92, 246, 0.26)",
    aurora2: "rgba(91, 33, 182, 0.18)",
    aurora3: "rgba(236, 72, 153, 0.14)",
    particleRgb: "139, 92, 246",
    dustRgb: "196, 181, 253",
    accentColor: "#8b5cf6",
  },
  "/spiritual": {
    id: "spiritual",
    name: "Spiritual Energy",
    aurora1: "rgba(236, 72, 153, 0.26)",
    aurora2: "rgba(168, 85, 247, 0.18)",
    aurora3: "rgba(244, 114, 182, 0.14)",
    particleRgb: "236, 72, 153",
    dustRgb: "249, 168, 212",
    accentColor: "#ec4899",
  },
  "/groceries": {
    id: "groceries",
    name: "Living Pantry & Groceries",
    aurora1: "rgba(16, 185, 129, 0.24)",
    aurora2: "rgba(4, 120, 87, 0.18)",
    aurora3: "rgba(52, 211, 153, 0.14)",
    particleRgb: "16, 185, 129",
    dustRgb: "110, 231, 183",
    accentColor: "#10b981",
  },
};

export default function CosmicBackground() {
  const canvasRef = useRef(null);
  const location = useLocation();

  // Active theme based on current route
  const currentTheme = useMemo(() => {
    return SPHERE_THEMES[location.pathname] || SPHERE_THEMES["/"];
  }, [location.pathname]);

  const themeRef = useRef(currentTheme);
  themeRef.current = currentTheme;

  // Track mouse coordinates for interactive spotlight and particle physics
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;

      // Update CSS variables for universal cursor spotlight
      document.documentElement.style.setProperty("--mouse-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${e.clientY}px`);
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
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

    // Living constellation particles
    const particleCount = 110;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      baseRadius: Math.random() * 1.8 + 0.6,
      radius: Math.random() * 1.8 + 0.6,
      alpha: Math.random() * 0.7 + 0.2,
      pulseSpeed: Math.random() * 0.02 + 0.005,
      isDust: Math.random() > 0.6,
    }));

    // Shooting stars queue
    const shootingStars = [];
    let lastShootingStarTime = Date.now();

    const createShootingStar = () => {
      shootingStars.push({
        x: Math.random() * (width * 0.75),
        y: Math.random() * (height * 0.4),
        length: Math.random() * 90 + 50,
        speed: Math.random() * 10 + 12,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.25,
        opacity: 1,
        fadeSpeed: 0.025,
      });
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const activeTheme = themeRef.current;
      const mouse = mouseRef.current;

      // Occasional shooting star (every 4-7 seconds on cockpit/finance)
      if (
        (activeTheme.hasShootingStars || activeTheme.id === "finance") &&
        Date.now() - lastShootingStarTime > 4500 &&
        Math.random() < 0.03
      ) {
        createShootingStar();
        lastShootingStarTime = Date.now();
      }

      // Render shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        star.x += Math.cos(star.angle) * star.speed;
        star.y += Math.sin(star.angle) * star.speed;
        star.opacity -= star.fadeSpeed;

        if (star.opacity <= 0 || star.x > width || star.y > height) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = star.x - Math.cos(star.angle) * star.length;
        const tailY = star.y - Math.sin(star.angle) * star.length;

        const grad = ctx.createLinearGradient(tailX, tailY, star.x, star.y);
        grad.addColorStop(0, `rgba(${activeTheme.dustRgb}, 0)`);
        grad.addColorStop(1, `rgba(${activeTheme.dustRgb}, ${star.opacity * 0.85})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(star.x, star.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Head glow
        ctx.beginPath();
        ctx.arc(star.x, star.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = activeTheme.accentColor;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Update and draw living constellation particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Move particle
        p.x += p.vx;
        p.y += p.vy;

        // Bounce gently at screen boundaries
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Interactive mouse interaction: subtle repulsion aura
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130 && dist > 0) {
            const force = (130 - dist) / 130;
            p.x += (dx / dist) * force * 1.8;
            p.y += (dy / dist) * force * 1.8;
          }
        }

        // Pulse alpha
        p.alpha += p.pulseSpeed;
        if (p.alpha > 0.85 || p.alpha < 0.2) {
          p.pulseSpeed = -p.pulseSpeed;
        }

        const rgb = p.isDust ? activeTheme.dustRgb : activeTheme.particleRgb;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;

        if (p.radius > 1.2) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = activeTheme.accentColor;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw luminous connection filaments between nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 85) {
            const filamentAlpha = (1 - dist / 85) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${activeTheme.particleRgb}, ${filamentAlpha})`;
            ctx.lineWidth = 0.8;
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
      {/* Living HTML5 Particle & Constellation Canvas */}
      <canvas ref={canvasRef} style={styles.canvas} />

      {/* Dynamic Ambient Fluid Aurora 1 (Top / Center) */}
      <div
        className="ambient-aurora ambient-aurora-1"
        style={{
          background: `radial-gradient(circle, ${currentTheme.aurora1} 0%, transparent 70%)`,
        }}
      />

      {/* Dynamic Ambient Fluid Aurora 2 (Bottom Right) */}
      <div
        className="ambient-aurora ambient-aurora-2"
        style={{
          background: `radial-gradient(circle, ${currentTheme.aurora2} 0%, transparent 70%)`,
        }}
      />

      {/* Dynamic Ambient Fluid Aurora 3 (Left / Mid) */}
      <div
        className="ambient-aurora ambient-aurora-3"
        style={{
          background: `radial-gradient(circle, ${currentTheme.aurora3} 0%, transparent 70%)`,
        }}
      />

      {/* Subtle Micro-Holographic Scanline Texture */}
      <div className="ambient-hologram-grid" />

      {/* Global Interactive Cursor Spotlight */}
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
    background: "#030712",
  },
  canvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    zIndex: 1,
  },
};
