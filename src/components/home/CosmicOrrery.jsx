import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { SPHERES } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import bodyOutline from "../../assets/bodyOutline.jpg";
import {
  Sparkles,
  Compass,
  Play,
  Pause,
  RotateCcw,
  Zap,
  ChevronRight,
  Eye,
  Layers,
  Activity,
  Maximize2,
} from "lucide-react";

// Planetary physical properties (Orrery Orbit specs)
const PLANET_SPECS = [
  {
    key: "physical",
    radius: 65,
    speed: 0.024,
    size: 20,
    hasRings: false,
    label: "Root",
  },
  {
    key: "environmental",
    radius: 98,
    speed: 0.019,
    size: 22,
    hasRings: false,
    label: "Sacral",
  },
  {
    key: "family",
    radius: 132,
    speed: 0.015,
    size: 24,
    hasRings: false,
    hasMoon: true,
    label: "Solar Plexus",
  },
  {
    key: "finance",
    radius: 168,
    speed: 0.012,
    size: 28,
    hasRings: true, // Emerald Saturn rings
    ringColor: "rgba(16, 185, 129, 0.75)",
    label: "Heart",
  },
  {
    key: "academic",
    radius: 204,
    speed: 0.009,
    size: 26,
    hasRings: false,
    label: "Throat",
  },
  {
    key: "shadow",
    radius: 240,
    speed: 0.007,
    size: 25,
    hasRings: true, // Violet dust rings
    ringColor: "rgba(168, 85, 247, 0.75)",
    label: "Third Eye",
  },
  {
    key: "spiritual",
    radius: 275,
    speed: 0.005,
    size: 30,
    hasRings: false,
    hasCorona: true, // Starlight rays
    label: "Crown",
  },
];

export default function CosmicOrrery() {
  const { dailyScoreData } = useApp();
  const [activeSphereKey, setActiveSphereKey] = useState("finance");
  const [viewMode, setViewMode] = useState("orbit"); // Defaults to living 3D 'orbit'
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [is3DMode, setIs3DMode] = useState(true);

  const activeSphere = SPHERES[activeSphereKey] || SPHERES.finance;
  const sphereStatus = dailyScoreData.spheresStatus[activeSphereKey];

  // Dynamic planet positions - precalculated on mount so planets never clump at center
  const [planetPositions, setPlanetPositions] = useState(() => {
    const tiltAngle = 56 * (Math.PI / 180);
    const cosTilt = Math.cos(tiltAngle);
    const sinTilt = Math.sin(tiltAngle);

    return PLANET_SPECS.map((spec, i) => {
      const theta = (i * (360 / 7) * Math.PI) / 180;
      const x = Math.cos(theta) * spec.radius;
      const flatY = Math.sin(theta) * spec.radius;
      const y = flatY * sinTilt;
      const z = flatY * cosTilt;
      const depthScale = 0.82 + ((z + spec.radius) / (spec.radius * 2)) * 0.38;

      return {
        key: spec.key,
        angle: theta,
        x,
        y,
        z,
        scale: depthScale,
      };
    });
  });

  const anglesRef = useRef(
    PLANET_SPECS.map((spec, i) => (i * (360 / 7) * Math.PI) / 180)
  );

  // 60FPS Planetary Orbital Simulation Loop
  useEffect(() => {
    if (viewMode !== "orbit") return;

    let animId;
    let lastTime = performance.now();

    const loop = (currentTime) => {
      const dt = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      if (isPlaying) {
        const tiltAngle = is3DMode ? 56 * (Math.PI / 180) : 0;
        const cosTilt = Math.cos(tiltAngle);
        const sinTilt = Math.sin(tiltAngle);

        const newPositions = PLANET_SPECS.map((spec, i) => {
          // Increment angle based on Keplerian speed
          anglesRef.current[i] += spec.speed * speedMultiplier * dt * 45;
          const theta = anglesRef.current[i];

          // 3D coordinates
          const x = Math.cos(theta) * spec.radius;
          const flatY = Math.sin(theta) * spec.radius;
          const y = flatY * sinTilt;
          const z = flatY * cosTilt;

          // Depth scaling factor
          const depthScale = is3DMode ? 0.82 + ((z + spec.radius) / (spec.radius * 2)) * 0.38 : 1;

          return {
            key: spec.key,
            x,
            y,
            z,
            scale: depthScale,
          };
        });

        // Sort by Z index so planets in back render behind the sun
        setPlanetPositions(newPositions);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [viewMode, isPlaying, speedMultiplier, is3DMode]);

  const handlePlanetSelect = (key) => {
    setActiveSphereKey(key);
    sound.playClick();
  };

  return (
    <div style={styles.container}>
      {/* Top Bar with Mode Toggle & Simulation Controls */}
      <div style={styles.topControlRow}>
        <div style={styles.headingBlock}>
          <div style={styles.iconCircle}>
            <Compass size={18} color="#00f0ff" />
          </div>
          <div>
            <div style={styles.titleLine}>
              <h2 style={styles.title}>Celestial Meridian & Planetary Orrery</h2>
              <span style={styles.liveTag}>60FPS SIMULATION</span>
            </div>
            <p style={styles.subtitle}>
              7 Energy Spheres orbiting in physical resonance with the Cosmic Center
            </p>
          </div>
        </div>

        {/* Orbit Controls (Speed, 3D Tilt, Play/Pause) */}
        <div style={styles.actionsRight}>
          {viewMode === "orbit" && (
            <div style={styles.orbitControlsBar}>
              {/* Play/Pause */}
              <button
                style={styles.orbitControlBtn}
                onClick={() => {
                  sound.playClick();
                  setIsPlaying(!isPlaying);
                }}
                title={isPlaying ? "Pause Orbits" : "Resume Orbits"}
              >
                {isPlaying ? <Pause size={13} color="#00f0ff" /> : <Play size={13} color="#10b981" />}
              </button>

              {/* Speed Multiplier */}
              <button
                style={styles.orbitControlBtn}
                onClick={() => {
                  sound.playClick();
                  setSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
                }}
                title="Orbital Warp Speed"
              >
                <Zap size={13} color="#f59e0b" />
                <span style={styles.speedLabel}>{speedMultiplier}x</span>
              </button>

              {/* 3D / 2D Perspective Toggle */}
              <button
                style={{
                  ...styles.orbitControlBtn,
                  ...(is3DMode ? styles.controlBtnActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setIs3DMode(!is3DMode);
                }}
                title="Toggle 3D Holographic Perspective"
              >
                <Maximize2 size={13} />
                <span style={styles.speedLabel}>{is3DMode ? "3D" : "2D"}</span>
              </button>
            </div>
          )}

          {/* Mode Switcher */}
          <div style={styles.toggleGroup}>
            <button
              style={{
                ...styles.toggleBtn,
                ...(viewMode === "orbit" ? styles.toggleBtnActive : {}),
              }}
              onClick={() => {
                setViewMode("orbit");
                sound.playClick();
              }}
            >
              Planetary Orbit (3D)
            </button>
            <button
              style={{
                ...styles.toggleBtn,
                ...(viewMode === "meridian" ? styles.toggleBtnActive : {}),
              }}
              onClick={() => {
                setViewMode("meridian");
                sound.playClick();
              }}
            >
              Chakra Meridian
            </button>
          </div>
        </div>
      </div>

      <div style={styles.orreryLayout}>
        {/* Visual Stage */}
        <div style={styles.visualStage}>
          {viewMode === "orbit" ? (
            /* =========================================================
               3D HOLOGRAPHIC PLANETARY ORRERY (LIVING MOVING PLANETS)
               ========================================================= */
            <div style={styles.orbitStageWrapper}>
              {/* Central Glowing Soul Core / Sun */}
              <div style={styles.sunCenter}>
                <div style={styles.sunCoronaPulse} />
                <div style={styles.sunCore} />
                <span style={styles.sunLabel}>SOUL</span>
              </div>

              {/* Orbital Rings (Projected Ellipses) */}
              {PLANET_SPECS.map((spec) => {
                const heightRadius = is3DMode ? spec.radius * Math.sin(56 * (Math.PI / 180)) : spec.radius;
                const isTargeted = activeSphereKey === spec.key;

                return (
                  <div
                    key={`ring-${spec.key}`}
                    style={{
                      ...styles.orbitTrackRing,
                      width: `${spec.radius * 2}px`,
                      height: `${heightRadius * 2}px`,
                      borderColor: isTargeted
                        ? SPHERES[spec.key].color
                        : "rgba(255, 255, 255, 0.08)",
                      boxShadow: isTargeted
                        ? `0 0 15px ${SPHERES[spec.key].glowColor}`
                        : "none",
                    }}
                  />
                );
              })}

              {/* Orbiting Moving Planets */}
              {planetPositions.map((pos) => {
                const spec = PLANET_SPECS.find((s) => s.key === pos.key);
                const sphere = SPHERES[pos.key];
                const isSelected = activeSphereKey === pos.key;
                const zIndex = Math.round((pos.z + 300) / 10);

                return (
                  <div
                    key={pos.key}
                    style={{
                      ...styles.planetAnchor,
                      transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
                      zIndex,
                    }}
                  >
                    {/* Planet Sphere Link */}
                    <Link
                      to={sphere.path}
                      style={{
                        ...styles.planetSphere,
                        width: `${spec.size * pos.scale}px`,
                        height: `${spec.size * pos.scale}px`,
                        background: sphere.gradient,
                        border: isSelected
                          ? `2px solid #ffffff`
                          : `1px solid rgba(255, 255, 255, 0.4)`,
                        boxShadow: isSelected
                          ? `0 0 35px ${sphere.color}, 0 0 15px #ffffff, inset -3px -3px 8px rgba(0,0,0,0.6)`
                          : `0 0 16px ${sphere.glowColor}, inset -2px -2px 6px rgba(0,0,0,0.5)`,
                        transform: `scale(${isSelected ? 1.25 : 1})`,
                      }}
                      onMouseEnter={() => handlePlanetSelect(pos.key)}
                      onClick={() => sound.playClick()}
                      title={`${sphere.name} • ${sphere.chakra} (Click to open)`}
                    >
                      {/* Saturn-like planetary rings */}
                      {spec.hasRings && (
                        <div
                          style={{
                            ...styles.saturnRing,
                            borderColor: spec.ringColor,
                            width: `${spec.size * pos.scale * 2.2}px`,
                            height: `${spec.size * pos.scale * 0.75}px`,
                          }}
                        />
                      )}

                      {/* Orbiting mini moon */}
                      {spec.hasMoon && (
                        <div
                          style={{
                            ...styles.orbitingMoon,
                            animation: "moonOrbit 3s infinite linear",
                          }}
                        />
                      )}
                    </Link>

                    {/* Planet Name Tooltip */}
                    <div
                      style={{
                        ...styles.planetTooltip,
                        opacity: isSelected ? 1 : 0.75,
                        borderColor: isSelected ? sphere.color : "rgba(255,255,255,0.15)",
                      }}
                    >
                      <span style={{ color: sphere.color, fontWeight: 800 }}>
                        {sphere.shortName}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* =========================================================
               CHAKRA MERIDIAN (SACRED ENERGY SPINE)
               ========================================================= */
            <div style={styles.meridianWrapper}>
              <img src={bodyOutline} alt="Meridian Outline" style={styles.bodyImage} />
              <div style={styles.spinalAxisLine} />

              {[
                { key: "spiritual", top: "7%", left: "50%", label: "Crown" },
                { key: "shadow", top: "18%", left: "50%", label: "Third Eye" },
                { key: "academic", top: "29%", left: "50%", label: "Throat" },
                { key: "finance", top: "42%", left: "50%", label: "Heart" },
                { key: "family", top: "54%", left: "50%", label: "Solar Plexus" },
                { key: "environmental", top: "68%", left: "50%", label: "Sacral" },
                { key: "physical", top: "82%", left: "50%", label: "Root" },
              ].map((node) => {
                const sphere = SPHERES[node.key];
                const isSelected = activeSphereKey === node.key;
                const status = dailyScoreData.spheresStatus[node.key];

                return (
                  <Link
                    key={node.key}
                    to={sphere.path}
                    style={{
                      ...styles.meridianNode,
                      top: node.top,
                      left: node.left,
                      background: sphere.gradient,
                      boxShadow: isSelected
                        ? `0 0 30px ${sphere.color}, inset -4px -4px 10px rgba(0,0,0,0.6)`
                        : `0 0 15px ${sphere.glowColor}, inset -3px -3px 8px rgba(0,0,0,0.5)`,
                      transform: `translate(-50%, -50%) scale(${isSelected ? 1.25 : 1})`,
                    }}
                    onMouseEnter={() => handlePlanetSelect(node.key)}
                    onClick={() => sound.playClick()}
                  >
                    <span style={styles.nodeTooltip}>{sphere.shortName}</span>
                    {status && status.completed === status.total && status.total > 0 && (
                      <div style={styles.masteryCheck}>✓</div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Info Telemetry Panel (Translucent Psychedelic Glass) */}
        <div style={styles.telemetryCard}>
          <div style={styles.telemetryHeader}>
            <div
              style={{
                ...styles.telemetryOrb,
                background: activeSphere.gradient,
                boxShadow: `0 0 25px ${activeSphere.glowColor}`,
              }}
            />
            <div>
              <span style={styles.chakraSubLabel}>{activeSphere.chakra}</span>
              <h3 style={styles.telemetryTitle}>{activeSphere.name}</h3>
            </div>
          </div>

          <p style={styles.loreTitleText}>"{activeSphere.loreTitle}"</p>
          <p style={styles.sphereDesc}>{activeSphere.description}</p>

          {/* Daily Progress */}
          <div style={styles.progressSection}>
            <div style={styles.progressRow}>
              <span style={styles.progressLabel}>Daily Alignment</span>
              <span style={{ ...styles.progressValue, color: activeSphere.color }}>
                {sphereStatus?.percentage || 0}% Complete
              </span>
            </div>
            <div style={styles.progressBarTrack}>
              <div
                style={{
                  ...styles.progressBarFill,
                  width: `${sphereStatus?.percentage || 0}%`,
                  backgroundColor: activeSphere.color,
                  boxShadow: `0 0 12px ${activeSphere.color}`,
                }}
              />
            </div>
            <div style={styles.taskCountNotice}>
              {sphereStatus?.completed || 0} of {sphereStatus?.total || 0} Daily Quests Fulfilled
            </div>
          </div>

          {/* Enter Sphere Button */}
          <Link
            to={activeSphere.path}
            style={{
              ...styles.enterBtn,
              background: `linear-gradient(135deg, ${activeSphere.color} 0%, rgba(15, 23, 42, 0.9) 100%)`,
              borderColor: activeSphere.accentLight,
              boxShadow: `0 4px 20px ${activeSphere.glowColor || "rgba(0, 240, 255, 0.3)"}`,
            }}
            onClick={() => sound.playClick()}
          >
            <span>Enter {activeSphere.name} Hub</span>
            <ChevronRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    borderRadius: "24px",
    background: "rgba(12, 18, 36, 0.68)",
    backdropFilter: "blur(28px) saturate(180%)",
    WebkitBackdropFilter: "blur(28px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    boxShadow: "0 20px 45px -15px rgba(0, 0, 0, 0.75), inset 0 1px 1px rgba(255, 255, 255, 0.18)",
    padding: "24px",
    marginBottom: "28px",
  },
  topControlRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "14px",
    flexWrap: "wrap",
    gap: "12px",
  },
  headingBlock: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconCircle: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    background: "rgba(0, 240, 255, 0.15)",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 15px rgba(0, 240, 255, 0.3)",
  },
  titleLine: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  liveTag: {
    fontSize: "9px",
    fontWeight: "800",
    letterSpacing: "0.08em",
    padding: "2px 6px",
    borderRadius: "6px",
    background: "rgba(16, 185, 129, 0.2)",
    border: "1px solid rgba(16, 185, 129, 0.4)",
    color: "#34d399",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  actionsRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  orbitControlsBar: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(255, 255, 255, 0.06)",
    padding: "3px 6px",
    borderRadius: "10px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  orbitControlBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "transparent",
    border: "none",
    color: "#cbd5e1",
    padding: "5px 8px",
    borderRadius: "6px",
    fontSize: "0.72rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.18s ease",
  },
  controlBtnActive: {
    background: "rgba(0, 240, 255, 0.2)",
    color: "#00f0ff",
  },
  speedLabel: {
    fontSize: "0.7rem",
    fontFamily: "monospace",
  },
  toggleGroup: {
    display: "flex",
    background: "rgba(255, 255, 255, 0.06)",
    borderRadius: "10px",
    padding: "3px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  toggleBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.78rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  toggleBtnActive: {
    background: "rgba(255, 255, 255, 0.14)",
    color: "#ffffff",
    boxShadow: "0 0 10px rgba(255, 255, 255, 0.1)",
  },
  orreryLayout: {
    display: "grid",
    gridTemplateColumns: "1.45fr 1fr",
    gap: "24px",
    alignItems: "center",
  },
  visualStage: {
    position: "relative",
    height: "500px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "radial-gradient(circle at center, rgba(16, 185, 129, 0.08) 0%, rgba(124, 58, 237, 0.05) 50%, transparent 80%)",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  orbitStageWrapper: {
    position: "relative",
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  sunCenter: {
    position: "absolute",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 15,
  },
  sunCoronaPulse: {
    position: "absolute",
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, transparent 70%)",
    filter: "blur(8px)",
    animation: "sunBreathe 3s infinite ease-in-out alternate",
  },
  sunCore: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "radial-gradient(circle at 35% 35%, #ffffff 0%, #fbbf24 45%, #ea580c 80%, #7c2d12 100%)",
    boxShadow: "0 0 35px rgba(245, 158, 11, 0.9), 0 0 60px rgba(234, 88, 12, 0.5)",
  },
  sunLabel: {
    fontSize: "9px",
    fontWeight: "900",
    letterSpacing: "0.12em",
    color: "#fef08a",
    marginTop: "4px",
    textShadow: "0 0 8px rgba(245, 158, 11, 0.8)",
  },
  orbitTrackRing: {
    position: "absolute",
    borderRadius: "50%",
    border: "1px dashed",
    pointerEvents: "none",
    transition: "border-color 0.25s ease, box-shadow 0.25s ease",
  },
  planetAnchor: {
    position: "absolute",
    top: "50%",
    left: "50%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "auto",
    transition: "transform 0.05s linear",
  },
  planetSphere: {
    position: "relative",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    textDecoration: "none",
    transition: "box-shadow 0.22s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
  },
  saturnRing: {
    position: "absolute",
    borderRadius: "50%",
    border: "2px solid",
    transform: "rotateX(75deg)",
    pointerEvents: "none",
    boxShadow: "0 0 10px currentColor",
  },
  orbitingMoon: {
    position: "absolute",
    width: "5px",
    height: "5px",
    borderRadius: "50%",
    background: "#ffffff",
    boxShadow: "0 0 6px #ffffff",
  },
  planetTooltip: {
    marginTop: "6px",
    background: "rgba(10, 14, 26, 0.88)",
    border: "1px solid",
    padding: "2px 7px",
    borderRadius: "6px",
    fontSize: "0.68rem",
    whiteSpace: "nowrap",
    boxShadow: "0 4px 12px rgba(0,0,0,0.6)",
    pointerEvents: "none",
    transition: "all 0.2s ease",
  },
  meridianWrapper: {
    position: "relative",
    width: "200px",
    height: "440px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  bodyImage: {
    height: "100%",
    width: "auto",
    opacity: 0.28,
    filter: "drop-shadow(0 0 18px rgba(0, 240, 255, 0.4))",
    userSelect: "none",
    pointerEvents: "none",
  },
  spinalAxisLine: {
    position: "absolute",
    top: "7%",
    bottom: "18%",
    left: "50%",
    width: "2px",
    background: "linear-gradient(180deg, #ec4899 0%, #a855f7 20%, #3b82f6 40%, #10b981 60%, #eab308 75%, #f97316 88%, #ef4444 100%)",
    transform: "translateX(-50%)",
    opacity: 0.75,
    boxShadow: "0 0 12px rgba(255, 255, 255, 0.6)",
  },
  meridianNode: {
    position: "absolute",
    width: "46px",
    height: "46px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease",
    textDecoration: "none",
  },
  nodeTooltip: {
    position: "absolute",
    left: "54px",
    background: "rgba(11, 15, 25, 0.92)",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    color: "#ffffff",
    padding: "3px 9px",
    borderRadius: "6px",
    fontSize: "0.72rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    pointerEvents: "none",
  },
  masteryCheck: {
    position: "absolute",
    bottom: "-2px",
    right: "-2px",
    width: "16px",
    height: "16px",
    borderRadius: "50%",
    background: "#10b981",
    color: "#ffffff",
    fontSize: "0.7rem",
    fontWeight: 900,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 8px #10b981",
  },
  telemetryCard: {
    background: "rgba(10, 15, 29, 0.75)",
    backdropFilter: "blur(24px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "20px",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    boxShadow: "0 14px 35px -10px rgba(0,0,0,0.7), inset 0 1px 1px rgba(255, 255, 255, 0.16)",
  },
  telemetryHeader: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  telemetryOrb: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    border: "1px solid rgba(255, 255, 255, 0.3)",
  },
  chakraSubLabel: {
    fontSize: "0.7rem",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#94a3b8",
  },
  telemetryTitle: {
    margin: "2px 0 0 0",
    fontSize: "1.2rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  loreTitleText: {
    margin: 0,
    fontSize: "0.82rem",
    fontStyle: "italic",
    color: "#93c5fd",
  },
  sphereDesc: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#94a3b8",
    lineHeight: 1.4,
  },
  progressSection: {
    marginTop: "4px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  progressRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "0.76rem",
  },
  progressLabel: {
    color: "#94a3b8",
  },
  progressValue: {
    fontWeight: 800,
  },
  progressBarTrack: {
    width: "100%",
    height: "6px",
    borderRadius: "3px",
    background: "rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
  },
  taskCountNotice: {
    fontSize: "0.68rem",
    color: "#64748b",
  },
  enterBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 18px",
    borderRadius: "14px",
    color: "#ffffff",
    fontWeight: 800,
    fontSize: "0.85rem",
    textDecoration: "none",
    border: "1px solid",
    marginTop: "6px",
    cursor: "pointer",
    transition: "all 0.22s ease",
  },
};
