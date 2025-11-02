// components/GroupNameInput.jsx
import React from "react";

const GroupNameInput = ({ groupName, setGroupName }) => {
  return (
    <div>
      <label>Group Name:</label>
      <input
        type="text"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        placeholder="Enter group name"
      />
    </div>
  );
};

export default GroupNameInput;
