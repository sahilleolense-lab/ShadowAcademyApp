import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { SPHERES } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import bodyOutline from "../../assets/bodyOutline.jpg";
import {
  Sparkles,
  Compass,
  ChevronRight,
  Eye,
  Activity,
  ShieldCheck,
  Check,
  Zap,
} from "lucide-react";

// 7 Sacred Energy Centers along the Kundalini Meridian (Perfect anatomical alignment with bodyOutline.jpg)
const CHAKRA_NODES = [
  {
    key: "spiritual",
    top: "21%",
    left: "50%",
    chakra: "Crown (Sahasrara)",
    labelSide: "right",
    tag: "Ascension & Will",
    frequency: "963 Hz",
  },
  {
    key: "shadow",
    top: "29%",
    left: "50%",
    chakra: "Third Eye (Ajna)",
    labelSide: "left",
    tag: "Intuition & Shadow",
    frequency: "852 Hz",
  },
  {
    key: "academic",
    top: "37%",
    left: "50%",
    chakra: "Throat (Vishuddha)",
    labelSide: "right",
    tag: "Intellect & Truth",
    frequency: "741 Hz",
  },
  {
    key: "finance",
    top: "47%",
    left: "50%",
    chakra: "Heart (Anahata)",
    labelSide: "left",
    tag: "Abundance & Harmony",
    frequency: "639 Hz",
  },
  {
    key: "family",
    top: "57%",
    left: "50%",
    chakra: "Solar Plexus (Manipura)",
    labelSide: "right",
    tag: "Kinship & Vital Fire",
    frequency: "528 Hz",
  },
  {
    key: "environmental",
    top: "67%",
    left: "50%",
    chakra: "Sacral (Svadhisthana)",
    labelSide: "left",
    tag: "Sanctuary & Flow",
    frequency: "417 Hz",
  },
  {
    key: "physical",
    top: "77%",
    left: "50%",
    chakra: "Root (Muladhara)",
    labelSide: "right",
    tag: "Grounding & Power",
    frequency: "396 Hz",
  },
];

export default function CosmicOrrery() {
  const { dailyScoreData } = useApp();
  const [activeSphereKey, setActiveSphereKey] = useState("finance");
  const [hoveredSphereKey, setHoveredSphereKey] = useState(null);

  const currentKey = hoveredSphereKey || activeSphereKey;
  const activeSphere = SPHERES[currentKey] || SPHERES.finance;
  const sphereStatus = dailyScoreData?.spheresStatus?.[currentKey];

  const handleSelectChakra = (key) => {
    setActiveSphereKey(key);
    sound.playClick();
  };

  const handleHoverChakra = (key) => {
    setHoveredSphereKey(key);
    sound.playClick();
  };

  const handleLeaveChakra = () => {
    setHoveredSphereKey(null);
  };

  return (
    <div style={styles.container}>
      {/* Top Bar / Header */}
      <div style={styles.topControlRow}>
        <div style={styles.headingBlock}>
          <div style={styles.iconCircle}>
            <Compass size={18} color="#00f0ff" />
          </div>
          <div>
            <div style={styles.titleLine}>
              <h2 style={styles.title}>Celestial Meridian & Energy Nexus</h2>
              <span style={styles.liveTag}>SHADOW ACADEMY HARMONIC MATRIX</span>
            </div>
            <p style={styles.subtitle}>
              7 Energy Spheres aligned along the Sacred Spine of Will, Balance & Regeneration
            </p>
          </div>
        </div>

        {/* Quick Sphere Indicator Pills */}
        <div style={styles.spheresQuickBar}>
          {CHAKRA_NODES.map((node) => {
            const sphere = SPHERES[node.key];
            const isTargeted = currentKey === node.key;
            const status = dailyScoreData?.spheresStatus?.[node.key];
            const isComplete = status && status.completed === status.total && status.total > 0;

            return (
              <button
                key={`pill-${node.key}`}
                style={{
                  ...styles.quickPill,
                  borderColor: isTargeted ? sphere.color : "rgba(255, 255, 255, 0.12)",
                  background: isTargeted ? `${sphere.color}25` : "rgba(15, 23, 42, 0.6)",
                  boxShadow: isTargeted ? `0 0 12px ${sphere.glowColor}` : "none",
                }}
                onClick={() => handleSelectChakra(node.key)}
                onMouseEnter={() => handleHoverChakra(node.key)}
                onMouseLeave={handleLeaveChakra}
                title={`${sphere.name} (${node.chakra})`}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: sphere.color,
                    boxShadow: `0 0 6px ${sphere.color}`,
                  }}
                />
                <span
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    color: isTargeted ? "#ffffff" : "#94a3b8",
                  }}
                >
                  {sphere.shortName}
                </span>
                {isComplete && <span style={styles.pillCheck}>✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Cockpit Layout: Central Avatar Stage + Telemetry Info Panel */}
      <div style={styles.orreryLayout}>
        {/* Superior Quality Visual Stage */}
        <div style={styles.visualStage}>
          {/* Ambient Ethereal Backlight Halo */}
          <div
            style={{
              ...styles.ambientBackdropGlow,
              background: `radial-gradient(circle at 50% 50%, ${activeSphere.color}25 0%, rgba(124, 58, 237, 0.15) 45%, transparent 75%)`,
            }}
          />

          {/* Central Meditating Figure Avatar Wrapper */}
          <div style={styles.avatarStageInner}>
            {/* The Authentic Shadow Academy Image in Superior Quality */}
            <div style={styles.imageFrame}>
              <img
                src={bodyOutline}
                alt="Shadow Academy Cosmic Meridian Avatar"
                style={styles.heroAvatarImage}
              />
              <div style={styles.imageVignetteOverlay} />
            </div>

            {/* Glowing Sushumna Spinal Conduit Line */}
            <div style={styles.spinalAxisLine}>
              <div
                style={{
                  ...styles.spinalPulseHead,
                  background: activeSphere.color,
                  boxShadow: `0 0 15px ${activeSphere.color}`,
                }}
              />
            </div>

            {/* 7 Sacred Chakra Energy Nodes with Non-Overlapping Guide Lines */}
            {CHAKRA_NODES.map((node) => {
              const sphere = SPHERES[node.key];
              const isSelected = currentKey === node.key;
              const status = dailyScoreData?.spheresStatus?.[node.key];
              const isComplete = status && status.completed === status.total && status.total > 0;
              const isLeft = node.labelSide === "left";

              return (
                <React.Fragment key={node.key}>
                  {/* Central Chakra Energy Core on the Spine */}
                  <Link
                    to={sphere.path}
                    style={{
                      ...styles.meridianNode,
                      top: node.top,
                      left: node.left,
                      transform: `translate(-50%, -50%) scale(${isSelected ? 1.3 : 1})`,
                      boxShadow: isSelected
                        ? `0 0 35px ${sphere.color}, 0 0 15px #ffffff, inset -2px -2px 6px rgba(0,0,0,0.6)`
                        : `0 0 16px ${sphere.glowColor}, inset -2px -2px 6px rgba(0,0,0,0.5)`,
                      border: isSelected ? "2px solid #ffffff" : `1.5px solid rgba(255, 255, 255, 0.5)`,
                      background: sphere.gradient,
                      zIndex: isSelected ? 30 : 20,
                    }}
                    onMouseEnter={() => handleHoverChakra(node.key)}
                    onMouseLeave={handleLeaveChakra}
                    onClick={() => handleSelectChakra(node.key)}
                    title={`${sphere.name} • ${node.chakra}`}
                  >
                    {/* Pulsing Resonance Ring */}
                    <div
                      style={{
                        ...styles.pulseRing,
                        borderColor: sphere.color,
                        opacity: isSelected ? 0.9 : 0.4,
                        animation: isSelected ? "chakraPulseFast 1.4s infinite ease-out" : "chakraPulseSlow 3s infinite ease-out",
                      }}
                    />

                    {/* Completion Mastery Check */}
                    {isComplete && <div style={styles.masteryCheck}>✓</div>}
                  </Link>

                  {/* Laser Guide Filament Connecting Node to Floating HUD Badge */}
                  <div
                    style={{
                      ...styles.guideFilament,
                      top: node.top,
                      ...(isLeft
                        ? { right: "calc(50% + 18px)", width: "55px" }
                        : { left: "calc(50% + 18px)", width: "55px" }),
                      borderColor: isSelected ? sphere.color : "rgba(255, 255, 255, 0.15)",
                      boxShadow: isSelected ? `0 0 8px ${sphere.color}` : "none",
                      opacity: isSelected ? 1 : 0.65,
                    }}
                  />

                  {/* Floating Harmonic HUD Badge (Non-Overlapping, Alternating Left/Right) */}
                  <button
                    type="button"
                    style={{
                      ...styles.hudLabelPill,
                      top: node.top,
                      ...(isLeft
                        ? { right: "calc(50% + 76px)", transform: "translateY(-50%)" }
                        : { left: "calc(50% + 76px)", transform: "translateY(-50%)" }),
                      borderColor: isSelected ? sphere.color : "rgba(255, 255, 255, 0.12)",
                      background: isSelected
                        ? "rgba(15, 23, 42, 0.92)"
                        : "rgba(10, 15, 30, 0.78)",
                      boxShadow: isSelected
                        ? `0 6px 20px -4px ${sphere.glowColor}, inset 0 1px 1px rgba(255,255,255,0.2)`
                        : "0 4px 14px rgba(0,0,0,0.5)",
                      zIndex: isSelected ? 25 : 15,
                    }}
                    onClick={() => handleSelectChakra(node.key)}
                    onMouseEnter={() => handleHoverChakra(node.key)}
                    onMouseLeave={handleLeaveChakra}
                  >
                    <div
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: sphere.color,
                        boxShadow: `0 0 6px ${sphere.color}`,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ textAlign: isLeft ? "right" : "left" }}>
                      <div style={styles.hudBadgeTitleRow}>
                        <span
                          style={{
                            ...styles.hudSphereName,
                            color: isSelected ? "#ffffff" : sphere.color,
                          }}
                        >
                          {sphere.name}
                        </span>
                        {isComplete && <span style={styles.miniCompleteBadge}>100%</span>}
                      </div>
                      <span style={styles.hudChakraSub}>{node.tag}</span>
                    </div>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right Info Telemetry Panel (Translucent Frosted Glass) */}
        <div style={styles.telemetryCard}>
          <div style={styles.telemetryHeader}>
            <div
              style={{
                ...styles.telemetryOrb,
                background: activeSphere.gradient,
                boxShadow: `0 0 25px ${activeSphere.glowColor}`,
              }}
            >
              <Zap size={20} color="#ffffff" />
            </div>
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

          {/* Chakra Resonance Frequency Spec */}
          <div style={styles.specBox}>
            <div style={styles.specItem}>
              <span style={styles.specLabel}>HARMONIC FREQ</span>
              <strong style={{ ...styles.specVal, color: activeSphere.color }}>
                {CHAKRA_NODES.find((n) => n.key === currentKey)?.frequency || "528 Hz"}
              </strong>
            </div>
            <div style={styles.specItem}>
              <span style={styles.specLabel}>COGNITIVE FOCUS</span>
              <strong style={styles.specVal}>
                {CHAKRA_NODES.find((n) => n.key === currentKey)?.tag || "Equilibrium"}
              </strong>
            </div>
          </div>

          {/* Enter Sphere Button */}
          <Link
            to={activeSphere.path}
            style={{
              ...styles.enterBtn,
              background: `linear-gradient(135deg, ${activeSphere.color} 0%, rgba(15, 23, 42, 0.95) 100%)`,
              borderColor: activeSphere.accentLight,
              boxShadow: `0 6px 25px ${activeSphere.glowColor || "rgba(0, 240, 255, 0.35)"}`,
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
    padding: "24px 28px",
    marginBottom: "28px",
    boxShadow: "0 18px 45px -10px rgba(0, 0, 0, 0.75), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)",
  },
  topControlRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "16px",
  },
  headingBlock: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconCircle: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 15px rgba(0, 240, 255, 0.2)",
  },
  titleLine: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    margin: 0,
    fontSize: "1.3rem",
    fontWeight: 800,
    color: "#ffffff",
    letterSpacing: "-0.01em",
  },
  liveTag: {
    fontSize: "0.65rem",
    fontWeight: 900,
    letterSpacing: "0.08em",
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(168, 85, 247, 0.18)",
    color: "#c084fc",
    border: "1px solid rgba(168, 85, 247, 0.35)",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "0.82rem",
    color: "#94a3b8",
  },
  spheresQuickBar: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    flexWrap: "wrap",
  },
  quickPill: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 10px",
    borderRadius: "10px",
    border: "1px solid",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  pillCheck: {
    fontSize: "0.68rem",
    color: "#34d399",
    fontWeight: 800,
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
    borderRadius: "22px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    background: "radial-gradient(ellipse at 50% 50%, rgba(124, 58, 237, 0.12) 0%, rgba(10, 15, 30, 0.95) 85%)",
    overflow: "hidden",
    boxShadow: "inset 0 0 50px rgba(0, 0, 0, 0.6)",
  },
  ambientBackdropGlow: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    transition: "background 0.5s ease",
  },
  avatarStageInner: {
    position: "relative",
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  imageFrame: {
    position: "relative",
    height: "92%",
    maxWidth: "92%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "18px",
    overflow: "hidden",
  },
  heroAvatarImage: {
    height: "100%",
    width: "auto",
    objectFit: "contain",
    borderRadius: "16px",
    filter: "contrast(1.18) saturate(1.25) brightness(1.08)",
    boxShadow: "0 0 50px rgba(168, 85, 247, 0.45)",
    userSelect: "none",
    pointerEvents: "none",
  },
  imageVignetteOverlay: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(ellipse 95% 95% at 50% 50%, transparent 60%, rgba(10, 14, 26, 0.85) 100%)",
    pointerEvents: "none",
  },
  spinalAxisLine: {
    position: "absolute",
    top: "20%",
    bottom: "22%",
    left: "50%",
    width: "3px",
    background: "linear-gradient(180deg, #ec4899 0%, #a855f7 16%, #00f0ff 33%, #10b981 50%, #f59e0b 66%, #f97316 83%, #ef4444 100%)",
    transform: "translateX(-50%)",
    boxShadow: "0 0 12px rgba(255, 255, 255, 0.7), 0 0 25px rgba(168, 85, 247, 0.5)",
    zIndex: 10,
    borderRadius: "2px",
  },
  spinalPulseHead: {
    position: "absolute",
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    left: "50%",
    transform: "translateX(-50%)",
    animation: "spinalPulseTravel 3.5s infinite ease-in-out",
  },
  meridianNode: {
    position: "absolute",
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    textDecoration: "none",
    transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease",
  },
  pulseRing: {
    position: "absolute",
    inset: "-6px",
    borderRadius: "50%",
    border: "2px solid",
    pointerEvents: "none",
  },
  masteryCheck: {
    position: "absolute",
    top: "-3px",
    right: "-3px",
    width: "15px",
    height: "15px",
    borderRadius: "50%",
    background: "#10b981",
    color: "#ffffff",
    fontSize: "9px",
    fontWeight: 900,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 6px #10b981",
    border: "1px solid #ffffff",
  },
  guideFilament: {
    position: "absolute",
    height: "1px",
    borderTop: "1px dashed",
    pointerEvents: "none",
    transition: "all 0.25s ease",
    zIndex: 12,
  },
  hudLabelPill: {
    position: "absolute",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "6px 12px",
    borderRadius: "12px",
    border: "1px solid",
    cursor: "pointer",
    transition: "all 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
    whiteSpace: "nowrap",
  },
  hudBadgeTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  hudSphereName: {
    fontSize: "0.78rem",
    fontWeight: 800,
    letterSpacing: "0.01em",
  },
  miniCompleteBadge: {
    fontSize: "0.62rem",
    padding: "1px 4px",
    borderRadius: "4px",
    background: "rgba(16, 185, 129, 0.2)",
    color: "#34d399",
    fontWeight: 800,
  },
  hudChakraSub: {
    display: "block",
    fontSize: "0.66rem",
    color: "#94a3b8",
    fontWeight: 600,
    marginTop: "1px",
  },
  telemetryCard: {
    borderRadius: "20px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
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
    lineHeight: 1.45,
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
  specBox: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "12px",
    padding: "10px 14px",
    border: "1px solid rgba(255, 255, 255, 0.06)",
  },
  specItem: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  specLabel: {
    fontSize: "0.62rem",
    fontWeight: 800,
    color: "#64748b",
    letterSpacing: "0.08em",
  },
  specVal: {
    fontSize: "0.8rem",
    color: "#ffffff",
    fontWeight: 700,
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
