import React, { useState } from "react";
import DailyScoreHero from "../components/home/DailyScoreHero";
import CosmicOrrery from "../components/home/CosmicOrrery";
import DailyFlowList from "../components/home/DailyFlowList";
import AddQuestModal from "../components/common/AddQuestModal";

export default function Home() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <div style={styles.page}>
      <DailyScoreHero onOpenAddModal={() => setIsAddModalOpen(true)} />
      <CosmicOrrery />
      <DailyFlowList onOpenAddModal={() => setIsAddModalOpen(true)} />

      <AddQuestModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
};
