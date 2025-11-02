import React from "react";

const GroupCreationForm = ({
  newElements,
  setNewElements,
  newCayleyTable,
  setNewCayleyTable,
  handleCreateGroup,
  error,
}) => {
  const generateCayleyTable = (elements) => {
    return new Array(elements.length)
      .fill(null)
      .map(() => new Array(elements.length).fill(""));
  };

  return (
    <div>
      <h2>Create New Group</h2>
      <div>
        <label>Elements (comma separated):</label>
        <input
          type="text"
          value={newElements.join(", ")}
          onChange={(e) => {
            const elements = e.target.value.split(",").map((el) => el.trim());
            setNewElements(elements);
            setNewCayleyTable(generateCayleyTable(elements)); // Reset the Cayley table when elements change
          }}
        />
      </div>

      <h3>Cayley Table</h3>
      <table className="cayley-table">
        <thead>
          <tr>
            <th></th>
            {newElements.map((element, index) => (
              <th key={index}>{element}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {newElements.map((rowElement, rowIndex) => (
            <tr key={rowIndex}>
              <td>{rowElement}</td>
              {newElements.map((colElement, colIndex) => (
                <td key={colIndex}>
                  <input
                    type="text"
                    value={
                      newCayleyTable[rowIndex]
                        ? newCayleyTable[rowIndex][colIndex] || ""
                        : ""
                    }
                    onChange={(e) =>
                      setNewCayleyTable((prevTable) => {
                        const updatedTable = [...prevTable];
                        updatedTable[rowIndex][colIndex] = e.target.value;
                        return updatedTable;
                      })
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={handleCreateGroup}>Create Group</button>
      {error && <div className="error">{error}</div>}
    </div>
  );
};

export default GroupCreationForm;
