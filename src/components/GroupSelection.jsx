import React from "react";
import "./GroupSelection.css"; // Import the CSS for styling

const GroupSelection = ({ groups, setSelectedGroup }) => {
  return (
    <div className="group-selection-container">
      <h3>Saved Groups</h3>
      <div className="group-list">
        {groups.map((group, index) => (
          <div
            key={index}
            className={`group-card ${
              group.isPredefined ? "predefined" : "new-group"
            }`}
          >
            <button
              className="group-button"
              onClick={() => setSelectedGroup(group)}
            >
              <span className="group-name">{group.name}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroupSelection;
