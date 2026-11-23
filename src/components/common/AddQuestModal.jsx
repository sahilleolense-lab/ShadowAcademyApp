import React from "react";
import NewTaskModal from "./NewTaskModal";

export default function AddQuestModal({
  isOpen,
  onClose,
  defaultSphereId = "physical",
  defaultAssignee = "charlee",
}) {
  return (
    <NewTaskModal
      isOpen={isOpen}
      onClose={onClose}
      defaultSphereId={defaultSphereId}
      defaultAssignee={defaultAssignee}
    />
  );
}
