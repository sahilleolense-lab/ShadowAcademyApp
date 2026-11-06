import React from "react";
import AdminDashboard from "../components/admin/AdminDashboard";

export default function Admin() {
  return (
    <div style={styles.page}>
      <AdminDashboard />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
};
