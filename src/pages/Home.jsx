import React from "react";
import DailyScoreHero from "../components/home/DailyScoreHero";
import CosmicOrrery from "../components/home/CosmicOrrery";
import DailyFlowList from "../components/home/DailyFlowList";

export default function Home() {
  return (
    <div style={styles.page}>
      <DailyScoreHero />
      <CosmicOrrery />
      <DailyFlowList />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
};
