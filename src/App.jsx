import React, { useState, useEffect } from "react";
import Group from "./Group";
import CayleyTable from "./components/CayleyTable";
import DraggableItems from "./components/DraggableItems";
import DropFields from "./components/DropFields";
import MultiplyButton from "./components/MultiplyButton";
import ResetButton from "./components/ResetButton";
import GroupNameInput from "./components/GroupNameInput"; // New component
import GroupCreationForm from "./components/GroupCreationForm"; // New component
import GroupSelection from "./components/GroupSelection"; // New component
import PredefinedGroups from "./components/PredefinedGroups"; // Import the new component
import GroupProperties from "./components/GroupProperties"; // Import GroupProperties component
import ImportExportControls from "./components/importExportControls";
import "./styles.css";

const App = () => {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [newElements, setNewElements] = useState([]);
  const [newCayleyTable, setNewCayleyTable] = useState([]);
  const [droppedElements, setDroppedElements] = useState([]);
  const [draggingElement, setDraggingElement] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [hoverPosition, setHoverPosition] = useState(null);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [groupName, setGroupName] = useState(""); // State for group name

  const handleCreateGroup = () => {
    if (!newElements || !newCayleyTable) {
      setError("Please provide both elements and a valid Cayley table.");
      return;
    }

    // Validate the Cayley table
    if (newCayleyTable.length !== newElements.length) {
      setError("Cayley table dimensions do not match the number of elements.");
      return;
    }

    const isValid = newCayleyTable.every(
      (row) =>
        row.length === newElements.length &&
        row.every((el) => newElements.includes(el))
    );

    if (!isValid) {
      setError("Cayley table contains invalid elements.");
      return;
    }

    const newGroupName = groupName || "Unnamed Group";
    const newGroup = new Group(newElements, newCayleyTable, newGroupName); // Ensure it's a Group instance
    setGroups([...groups, newGroup]);
    setSelectedGroup(newGroup);
    setError("");
    setGroupName(""); // Clear group name input after creation
  };

  const handleSaveSubgroup = (subgroupGroup) => {
    // Avoid duplicates (optional)
    if (!groups.some((g) => g.name === subgroupGroup.name)) {
      setGroups((prev) => [...prev, subgroupGroup]);
      setSelectedGroup(subgroupGroup);
    }
  };

  const handleMultiply = () => {
    if (!selectedGroup) return;
    let result = droppedElements[0];
    for (let i = 1; i < droppedElements.length; i++) {
      if (droppedElements[i]) {
        result = selectedGroup.multiply(result, droppedElements[i]);
      }
    }
    setResult(result);
  };

  useEffect(() => {
    if (selectedGroup) {
      setNewElements(selectedGroup.elements);
      setNewCayleyTable(selectedGroup.cayleyTable);
      // Reset the multiplication fields when a new group is selected
      setDroppedElements([]);
      setDraggingElement(null);
      setHoverIndex(null);
      setHoverPosition(null);
      setResult(""); // Clear the result as well
    }
  }, [selectedGroup]); // This effect runs when the selectedGroup changes

  return (
    <div className="container">
      {/* Left Side: Group Content */}
      <div className="group-content">
        <h1>Group Theory</h1>
        {selectedGroup ? (
          <>
            <CayleyTable group={selectedGroup} />
            <h3>Drag elements to the fields below:</h3>
            <DraggableItems
              elements={selectedGroup.elements}
              onDragStart={(e, element) => setDraggingElement(element)}
            />
            <DropFields
              droppedElements={droppedElements}
              setDroppedElements={setDroppedElements}
              draggingElement={draggingElement}
              hoverIndex={hoverIndex}
              hoverPosition={hoverPosition}
              setHoverIndex={setHoverIndex}
              setHoverPosition={setHoverPosition}
            />
            <MultiplyButton result={result} onMultiply={handleMultiply} />
            <ResetButton
              setDroppedElements={setDroppedElements}
              setResult={setResult}
            />
            {/* Display Group Properties */}
            {selectedGroup && (
              <GroupProperties
                group={selectedGroup}
                subgroups={selectedGroup.subgroups || []}
                normalSubgroups={selectedGroup.normalSubgroups || []}
                conjugacyClasses={selectedGroup.conjugacyClasses || []}
                centerSubgroup={selectedGroup.centerSubgroup || []}
                commutatorSubgroup={selectedGroup.commutatorSubgroup || []}
                onSaveSubgroup={handleSaveSubgroup}
              />
            )}
          </>
        ) : (
          <div className="div">Please select or create a group</div>
        )}
      </div>

      {/* Right Side: Group Controls */}
      <div className="group-controls">
        <GroupNameInput groupName={groupName} setGroupName={setGroupName} />
        <GroupCreationForm
          newElements={newElements}
          setNewElements={setNewElements}
          newCayleyTable={newCayleyTable}
          setNewCayleyTable={setNewCayleyTable}
          handleCreateGroup={handleCreateGroup}
          error={error}
        />
        <GroupSelection groups={groups} setSelectedGroup={setSelectedGroup} />
        <ImportExportControls
          savedGroups={groups}
          setSavedGroups={setGroups}
          selectedGroup={selectedGroup}
        />
        ;
      </div>

      {/* Initialize Predefined Groups */}
      <PredefinedGroups
        setGroups={setGroups}
        setSelectedGroup={setSelectedGroup}
        setNewElements={setNewElements}
        setNewCayleyTable={setNewCayleyTable}
        setGroupName={setGroupName}
      />
    </div>
  );
};

export default App;
