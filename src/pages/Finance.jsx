import React from "react";
import StatementFinanceHub from "../components/finance/StatementFinanceHub";

export default function Finance() {
  return (
    <div style={styles.page}>
      <StatementFinanceHub />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1380px",
    margin: "0 auto",
  },
};
