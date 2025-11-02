const CayleyTable = ({ group }) => {
  console.log("Group in CayleyTable:", group);
  if (!group) {
    return null; // Safeguard against undefined or null group
  }

  const { elements, cayleyTable } = group;

  return (
    <div className="cayley-table-container">
      <h2>Cayley Table</h2>
      <table className="cayley-table">
        <thead>
          <tr>
            <th></th>
            {elements.map((element, index) => (
              <th key={index}>{element}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {elements.map((rowElement, rowIndex) => (
            <tr key={rowIndex}>
              <td className="first-column">{rowElement}</td>
              {elements.map((colElement, colIndex) => (
                <td key={colIndex}>{cayleyTable[rowElement][colElement]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CayleyTable;
