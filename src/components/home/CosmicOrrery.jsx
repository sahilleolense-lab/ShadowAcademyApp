import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { SPHERES } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import bodyOutline from "../../assets/bodyOutline.jpg";
import { Sparkles, Compass, Eye, ChevronRight, Activity } from "lucide-react";

export default function CosmicOrrery() {
  const { dailyScoreData } = useApp();
  const [activeSphereKey, setActiveSphereKey] = useState("finance");
  const [viewMode, setViewMode] = useState("meridian"); // 'meridian' | 'orbit'

  const activeSphere = SPHERES[activeSphereKey] || SPHERES.finance;
  const sphereStatus = dailyScoreData.spheresStatus[activeSphereKey];

  const handlePlanetHover = (key) => {
    setActiveSphereKey(key);
    sound.playClick();
  };

  return (
    <div style={styles.container}>
      {/* Top Bar with Mode Toggle */}
      <div style={styles.topControlRow}>
        <div style={styles.headingBlock}>
          <div style={styles.iconCircle}>
            <Compass size={18} color="#00f0ff" />
          </div>
          <div>
            <h2 style={styles.title}>Celestial Meridian & Planetary Orrery</h2>
            <p style={styles.subtitle}>7 Cosmic Spheres of Balance, Regeneration & Will</p>
          </div>
        </div>

        <div style={styles.toggleGroup}>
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
            Celestial Orbit
          </button>
        </div>
      </div>

      <div style={styles.orreryLayout}>
        {/* Visual Stage */}
        <div style={styles.visualStage}>
          {viewMode === "meridian" ? (
            /* Chakra Meridian Body Outline View */
            <div style={styles.meridianWrapper}>
              <img src={bodyOutline} alt="Meridian Outline" style={styles.bodyImage} />
              <div style={styles.spinalAxisLine} />

              {/* 7 Pulsing Chakra Spheres along Meridian */}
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
                    onMouseEnter={() => handlePlanetHover(node.key)}
                    onClick={() => sound.playQuestComplete()}
                  >
                    <span style={styles.nodeTooltip}>{sphere.shortName}</span>
                    {status && status.completed === status.total && status.total > 0 && (
                      <div style={styles.masteryCheck}>✓</div>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : (
            /* Planetary Orbit View */
            <div style={styles.orbitWrapper}>
              <div style={styles.sunCenter}>
                <div style={styles.sunCore} />
                <span style={styles.sunLabel}>SOUL</span>
              </div>

              {[
                { key: "spiritual", radius: 240, angle: 30 },
                { key: "shadow", radius: 210, angle: 90 },
                { key: "academic", radius: 180, angle: 150 },
                { key: "finance", radius: 150, angle: 210 },
                { key: "family", radius: 120, angle: 270 },
                { key: "environmental", radius: 90, angle: 330 },
                { key: "physical", radius: 60, angle: 45 },
              ].map((planet) => {
                const sphere = SPHERES[planet.key];
                const isSelected = activeSphereKey === planet.key;
                const rad = (planet.angle * Math.PI) / 180;
                const x = Math.cos(rad) * planet.radius;
                const y = Math.sin(rad) * planet.radius;

                return (
                  <React.Fragment key={planet.key}>
                    {/* Orbit track ring */}
                    <div
                      style={{
                        ...styles.orbitRing,
                        width: `${planet.radius * 2}px`,
                        height: `${planet.radius * 2}px`,
                      }}
                    />

                    {/* Planet sphere */}
                    <Link
                      to={sphere.path}
                      style={{
                        ...styles.orbitPlanet,
                        background: sphere.gradient,
                        transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${isSelected ? 1.3 : 1})`,
                        boxShadow: isSelected
                          ? `0 0 25px ${sphere.color}, inset -3px -3px 8px rgba(0,0,0,0.6)`
                          : `0 0 10px ${sphere.glowColor}`,
                      }}
                      onMouseEnter={() => handlePlanetHover(planet.key)}
                      onClick={() => sound.playQuestComplete()}
                    >
                      <span style={styles.nodeTooltip}>{sphere.shortName}</span>
                    </Link>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Info Telemetry Panel */}
        <div style={styles.telemetryCard}>
          <div style={styles.telemetryHeader}>
            <div
              style={{
                ...styles.telemetryOrb,
                background: activeSphere.gradient,
                boxShadow: `0 0 20px ${activeSphere.glowColor}`,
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
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.7)",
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
    background: "rgba(0, 240, 255, 0.1)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#94a3b8",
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
    background: "rgba(255, 255, 255, 0.12)",
    color: "#ffffff",
  },
  orreryLayout: {
    display: "grid",
    gridTemplateColumns: "1.4fr 1fr",
    gap: "24px",
    alignItems: "center",
  },
  visualStage: {
    position: "relative",
    height: "460px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "radial-gradient(circle at center, rgba(168, 85, 247, 0.06) 0%, transparent 70%)",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    overflow: "hidden",
  },
  meridianWrapper: {
    position: "relative",
    width: "180px",
    height: "420px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  bodyImage: {
    height: "100%",
    width: "auto",
    opacity: 0.22,
    filter: "drop-shadow(0 0 15px rgba(0, 240, 255, 0.3))",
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
    opacity: 0.6,
    boxShadow: "0 0 8px rgba(255, 255, 255, 0.5)",
  },
  meridianNode: {
    position: "absolute",
    width: "44px",
    height: "44px",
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
    left: "52px",
    background: "rgba(11, 15, 25, 0.9)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    padding: "2px 8px",
    borderRadius: "6px",
    fontSize: "0.7rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    pointerEvents: "none",
  },
  masteryCheck: {
    position: "absolute",
    bottom: "-2px",
    right: "-2px",
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    background: "#10b981",
    color: "#ffffff",
    fontSize: "0.65rem",
    fontWeight: 900,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  orbitWrapper: {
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
  },
  sunCore: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "radial-gradient(circle at 30% 30%, #ffffff, #f59e0b 60%, #b45309 100%)",
    boxShadow: "0 0 30px rgba(245, 158, 11, 0.8)",
  },
  sunLabel: {
    fontSize: "0.62rem",
    fontWeight: 800,
    letterSpacing: "0.1em",
    color: "#f59e0b",
    marginTop: "4px",
  },
  orbitRing: {
    position: "absolute",
    borderRadius: "50%",
    border: "1px dashed rgba(255, 255, 255, 0.08)",
    pointerEvents: "none",
  },
  orbitPlanet: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
    textDecoration: "none",
  },
  telemetryCard: {
    padding: "20px",
    borderRadius: "18px",
    background: "rgba(11, 15, 25, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  telemetryHeader: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  telemetryOrb: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
  },
  chakraSubLabel: {
    display: "block",
    fontSize: "0.72rem",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  telemetryTitle: {
    margin: "2px 0 0 0",
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  loreTitleText: {
    margin: 0,
    fontSize: "0.82rem",
    color: "#cbd5e1",
    fontStyle: "italic",
  },
  sphereDesc: {
    margin: 0,
    fontSize: "0.82rem",
    color: "#94a3b8",
    lineHeight: 1.45,
  },
  progressSection: {
    background: "rgba(255, 255, 255, 0.03)",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.06)",
  },
  progressRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.78rem",
    fontWeight: 600,
    marginBottom: "6px",
  },
  progressLabel: {
    color: "#94a3b8",
  },
  progressValue: {
    fontWeight: 700,
  },
  progressBarTrack: {
    height: "6px",
    borderRadius: "3px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.4s ease",
  },
  taskCountNotice: {
    marginTop: "6px",
    fontSize: "0.72rem",
    color: "#64748b",
  },
  enterBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 18px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.88rem",
    textDecoration: "none",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.4)",
    transition: "all 0.2s ease",
  },
};
