import React, { useEffect } from "react";
import Group from "../Group"; // Correct import path

// Predefined Z2 Group
const predefinedZ2Group = {
  elements: [0, 1],
  cayleyTable: [
    [0, 1], // 0 * 0 = 0, 0 * 1 = 0
    [1, 0], // 1 * 0 = 0, 1 * 1 = 1
  ],
  name: "Z2",
};

// Predefined Z3 Group
const predefinedZ3Group = {
  elements: [0, 1, 2],
  cayleyTable: [
    [0, 1, 2], // 0 * 0 = 0, 0 * 1 = 1, 0 * 2 = 2
    [1, 2, 0], // 1 * 0 = 1, 1 * 1 = 2, 1 * 2 = 0
    [2, 0, 1], // 2 * 0 = 2, 2 * 1 = 0, 2 * 2 = 1
  ],
  name: "Z3",
};

// Predefined Z2XZ2 Group
const predefinedZ2xZ2Group = {
  elements: ["00", "01", "10", "11"],
  cayleyTable: [
    ["00", "01", "10", "11"],
    ["01", "00", "11", "10"], // fixed last element here
    ["10", "11", "00", "01"],
    ["11", "10", "01", "00"], // fixed second element here
  ],
  name: "Z2 x Z2",
};

// Predefined Z4 Group
const predefinedZ4Group = {
  elements: [0, 1, 2, 3],
  cayleyTable: [
    [0, 1, 2, 3], // 0 + 0 = 0, 0 + 1 = 1, 0 + 2 = 2, 0 + 3 = 3
    [1, 2, 3, 0], // 1 + 0 = 1, 1 + 1 = 2, 1 + 2 = 3, 1 + 3 = 0
    [2, 3, 0, 1], // 2 + 0 = 2, 2 + 1 = 3, 2 + 2 = 0, 2 + 3 = 1
    [3, 0, 1, 2], // 3 + 0 = 3, 3 + 1 = 0, 3 + 2 = 1, 3 + 3 = 2
  ],
  name: "Z4",
};

// Predefined Z5 Group
const predefinedZ5Group = {
  elements: [0, 1, 2, 3, 4],
  cayleyTable: [
    [0, 1, 2, 3, 4], // 0 + 0 = 0, 0 + 1 = 1, 0 + 2 = 2, 0 + 3 = 3, 0 + 4 = 4
    [1, 2, 3, 4, 0], // 1 + 0 = 1, 1 + 1 = 2, 1 + 2 = 3, 1 + 3 = 4, 1 + 4 = 0
    [2, 3, 4, 0, 1], // 2 + 0 = 2, 2 + 1 = 3, 2 + 2 = 4, 2 + 3 = 0, 2 + 4 = 1
    [3, 4, 0, 1, 2], // 3 + 0 = 3, 3 + 1 = 4, 3 + 2 = 0, 3 + 3 = 1, 3 + 4 = 2
    [4, 0, 1, 2, 3], // 4 + 0 = 4, 4 + 1 = 0, 4 + 2 = 1, 4 + 3 = 2, 4 + 4 = 3
  ],
  name: "Z5",
};

const PredefinedGroups = ({
  setGroups,
  setSelectedGroup,
  setNewElements,
  setNewCayleyTable,
  setGroupName,
}) => {
  useEffect(() => {
    // Initialize the predefined groups when the app loads
    const predefinedGroups = [
      predefinedZ2Group, // Z2 group
      predefinedZ3Group, // Z3 group
      predefinedZ2xZ2Group, // Z2XZ2 group
      predefinedZ4Group, // Z4 group
      predefinedZ5Group, // Z5 group
    ];

    const newGroups = predefinedGroups.map((group) => {
      const newGroup = new Group(group.elements, group.cayleyTable, group.name);
      newGroup.isPredefined = true; // Set isPredefined to true for predefined groups
      return newGroup;
    });

    setGroups(newGroups); // Add the predefined groups to the groups list
    setSelectedGroup(newGroups[0]); // Select the first predefined group (Z2)
    setNewElements(newGroups[0].elements);
    setNewCayleyTable(newGroups[0].cayleyTable);
    setGroupName(newGroups[0].name);
  }, [
    setGroups,
    setSelectedGroup,
    setNewElements,
    setNewCayleyTable,
    setGroupName,
  ]);

  return null; // This component doesn't render anything itself
};

export default PredefinedGroups;
