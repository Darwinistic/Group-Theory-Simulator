import React from "react";
import Group from "../Group";

export default function ImportExportControls({
  savedGroups,
  setSavedGroups,
  selectedGroup,
}) {
  // Import a group from a JSON file
  const importGroup = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let importedGroup = JSON.parse(e.target.result);

        if (!Array.isArray(importedGroup.elements)) {
          throw new Error("Invalid group format: elements is not an array");
        }

        // If cayleyTable is object form, convert to 2D array
        let cayleyTable;
        if (Array.isArray(importedGroup.cayleyTable)) {
          cayleyTable = importedGroup.cayleyTable.map((row) => row.map(String));
        } else {
          cayleyTable = importedGroup.elements.map((rowEl) =>
            importedGroup.elements.map((colEl) =>
              String(importedGroup.cayleyTable[rowEl][colEl])
            )
          );
        }

        setSavedGroups((prev) => [
          ...prev,
          new Group(
            importedGroup.elements.map(String),
            cayleyTable,
            importedGroup.name
          ),
        ]);
      } catch (err) {
        console.error("Invalid group file", err);
      }
    };
    reader.readAsText(file);
  };

  // Export selected group as JSON file
  const exportGroup = (group) => {
    const safeGroup = {
      ...group,
      elements: group.elements.map(String),
      cayleyTable: group.elements.map((rowEl) =>
        group.elements.map((colEl) => String(group.cayleyTable[rowEl][colEl]))
      ),
    };

    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(safeGroup, null, 2));
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", safeGroup.name + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (!selectedGroup) return null; // hide if no group selected

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>Import / Export Groups</h3>
      <input type="file" accept=".json" onChange={importGroup} />
      <div>
        <button
          onClick={() => exportGroup(selectedGroup)}
          style={{ margin: "5px" }}
        >
          Export {selectedGroup.name}
        </button>
      </div>
    </div>
  );
}
