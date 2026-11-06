import React, { useEffect, useRef } from "react";

export default function CosmicBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Generate stars
    const starCount = 130;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.8 + 0.2,
      velocity: (Math.random() * 0.05 + 0.02) * (Math.random() > 0.5 ? 1 : -1),
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint stars with gentle twinkle
      stars.forEach((star) => {
        star.alpha += star.velocity;
        if (star.alpha > 0.95 || star.alpha < 0.2) {
          star.velocity = -star.velocity;
        }

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.shadowBlur = star.radius > 1 ? 6 : 0;
        ctx.shadowColor = "#a855f7";
        ctx.fill();
      });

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
      <canvas ref={canvasRef} style={styles.canvas} />
      <div style={styles.aurora1} />
      <div style={styles.aurora2} />
      <div style={styles.aurora3} />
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
    background: "linear-gradient(180deg, #020617 0%, #090d16 50%, #030712 100%)",
  },
  canvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
  },
  aurora1: {
    position: "absolute",
    top: "-15%",
    left: "20%",
    width: "60vw",
    height: "50vh",
    background: "radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, transparent 70%)",
    filter: "blur(60px)",
  },
  aurora2: {
    position: "absolute",
    bottom: "5%",
    right: "-10%",
    width: "50vw",
    height: "45vh",
    background: "radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)",
    filter: "blur(70px)",
  },
  aurora3: {
    position: "absolute",
    top: "40%",
    left: "-10%",
    width: "45vw",
    height: "40vh",
    background: "radial-gradient(circle, rgba(59, 130, 246, 0.12) 0%, transparent 70%)",
    filter: "blur(60px)",
  },
};
