import React, { useState, useRef, useEffect } from "react";
import SubgroupLattice from "./SubgroupLattice";

export default function GroupProperties({ group, onSaveSubgroup }) {
  const [subgroups, setSubgroups] = useState([]);
  const [normalSubgroups, setNormalSubgroups] = useState([]);
  const [conjugacyClasses, setConjugacyClasses] = useState([]);
  const [centerSubgroup, setCenterSubgroup] = useState([]);
  const [commutatorSubgroup, setCommutatorSubgroup] = useState([]);

  const [showSubgroups, setShowSubgroups] = useState(false);
  const [showNormalSubgroups, setShowNormalSubgroups] = useState(false);
  const [showConjugacyClasses, setShowConjugacyClasses] = useState(false);
  const [showCenterSubgroup, setShowCenterSubgroup] = useState(false);
  const [showCommutatorSubgroup, setShowCommutatorSubgroup] = useState(false);

  const [subgroupPage, setSubgroupPage] = useState(1);
  const [normalPage, setNormalSubgroupPage] = useState(1);

  const [openPopup, setOpenPopup] = useState({ type: null, index: null });
  const [subgroupToSave, setSubgroupToSave] = useState(null);
  const [popupPos, setPopupPos] = useState({ x: 0, y: 0 });

  const popupRef = useRef();
  const perPage = 10;

  const handleItemClick = (type, index, e) => {
    let sg = null;
    if (type === "subgroup") {
      sg = subgroups[index];
    } else if (type === "normal") {
      sg = normalSubgroups[index];
    } else if (type === "center") {
      sg = { elements: centerSubgroup };
    } else if (type === "commutator") {
      sg = { elements: Array.from(commutatorSubgroup) };
    } else if (type === "abelianization") {
      sg = group.abelianization();
    }

    if (!sg) return;

    setSubgroupToSave(sg);
    setPopupPos({ x: e.clientX, y: e.clientY });
    setOpenPopup({ type, index });
  };

  useEffect(() => {
    setSubgroups([]);
    setNormalSubgroups([]);
    setConjugacyClasses([]);
    setCenterSubgroup([]);

    setShowNormalSubgroups(false);
    setShowSubgroups(false);
    setShowConjugacyClasses(false);
    setShowCenterSubgroup(false);
    setOpenPopup({ type: null, index: null });
  }, [group]);

  useEffect(() => {
    if (showSubgroups) {
      const subs = group.findSubgroups();
      setSubgroups(subs);
      setSubgroupPage(1); // reset paging when reloading
    }
    if (showNormalSubgroups) {
      const subsNormal = group.findNormalSubgroups();
      setNormalSubgroups(subsNormal);
      setNormalSubgroupPage(1); // reset paging when reloading
    }
    if (showConjugacyClasses) {
      const classes = group.findConjugacyClasses();
      setConjugacyClasses(classes);
    }
    if (showCenterSubgroup) {
      const centergroup = group.findCenter();
      console.log(centergroup);
      setCenterSubgroup(centergroup);
    }
  }, [
    showSubgroups,
    showNormalSubgroups,
    showConjugacyClasses,
    showCenterSubgroup,
  ]);

  return (
    <div style={{ position: "relative" }}>
      {/* Subgroups */}
      <p>
        <strong>Subgroups:</strong>
      </p>
      {!showSubgroups && (
        <button onClick={() => setShowSubgroups(true)}>Load Subgroups</button>
      )}
      {showSubgroups && (
        <button onClick={() => setShowSubgroups(false)}>Hide Subgroups</button>
      )}
      {showSubgroups && (
        <>
          <ul>
            {subgroups.slice(0, subgroupPage * perPage).map((sg, i) => (
              <li
                key={i}
                data-subgroup-item
                style={{ cursor: "pointer", userSelect: "none" }}
                onClick={(e) => handleItemClick("subgroup", i, e)}
              >
                {sg.elements.join(", ")}
              </li>
            ))}
          </ul>
          {subgroups.length > subgroupPage * perPage && (
            <button onClick={() => setSubgroupPage((p) => p + 1)}>
              Load more
            </button>
          )}
        </>
      )}
      {/* Normal Subgroups */}
      <p>
        <strong>Normal Subgroups:</strong>
      </p>
      {!showNormalSubgroups && (
        <button onClick={() => setShowNormalSubgroups(true)}>
          Load Normal Subgroups
        </button>
      )}
      {showNormalSubgroups && (
        <>
          <ul>
            {normalSubgroups.length === 0 ? (
              <li>None</li>
            ) : (
              normalSubgroups.slice(0, normalPage * perPage).map((ng, i) => (
                <li
                  key={i}
                  data-subgroup-item
                  style={{ cursor: "pointer", userSelect: "none" }}
                  onClick={(e) => handleItemClick("normal", i, e)}
                >
                  {ng.elements.join(", ")}
                </li>
              ))
            )}
          </ul>
          {normalSubgroups.length > normalPage * perPage && (
            <button onClick={() => setNormalSubgroupPage((p) => p + 1)}>
              Load more
            </button>
          )}
        </>
      )}
      {/* Conjugacy Classes */}
      <p>
        <strong>Conjugacy Classes:</strong>
      </p>
      {!showConjugacyClasses && (
        <button onClick={() => setShowConjugacyClasses(true)}>
          Load Conjugacy Classes
        </button>
      )}
      <ul>
        {conjugacyClasses.map((cls, i) => (
          <li key={i}>{cls.map((e) => e.toString()).join(", ")}</li>
        ))}
      </ul>

      {/* Center */}
      <p>
        <strong>Center Z(G):</strong>{" "}
        {!showCenterSubgroup && (
          <button onClick={() => setShowCenterSubgroup(true)}>
            Load Center Z(G)
          </button>
        )}
        <span
          data-subgroup-item
          style={{ cursor: "pointer", userSelect: "none", color: "blue" }}
          onClick={(e) => handleItemClick("center", null, e)}
        >
          {centerSubgroup.map((e) => e.toString()).join(", ")}
        </span>
      </p>
      {/* Commutator Subgroup */}
      <p>
        <strong>Commutator Subgroup:</strong>{" "}
        <span
          data-subgroup-item
          style={{ cursor: "pointer", userSelect: "none", color: "blue" }}
          onClick={(e) => handleItemClick("commutator", null, e)}
        >
          {Array.from(commutatorSubgroup)
            .map((e) => e.toString())
            .join(", ")}
        </span>
      </p>
      {/* Abelianization Group */}
      <p>
        <strong>Abelianization G/[G,G]:</strong>{" "}
        <span
          data-subgroup-item
          style={{ cursor: "pointer", userSelect: "none", color: "green" }}
          onClick={(e) => handleItemClick("abelianization", null, e)}
        >
          {`[${group.name} / [G,G]] (${
            group.abelianization().elements.length
          } elements)`}
        </span>
      </p>
      {/* Popup for saving subgroup */}
      {openPopup.type && subgroupToSave && (
        <div
          ref={popupRef}
          style={{
            position: "fixed",
            top: popupPos.y - 20,
            left: popupPos.x - 500,
            backgroundColor: "#333",
            color: "#fff",
            padding: "0px 10px 5px 5px",
            borderRadius: 6,
            zIndex: 1000,
            userSelect: "none",
            minWidth: 220,
          }}
        >
          <button
            onClick={() => {
              onSaveSubgroup(subgroupToSave);
              setOpenPopup({ type: null, index: null });
            }}
          >
            Save this {openPopup.type} as a new group
          </button>
        </div>
      )}
      {/* Subgroup lattice */}
      <h4>Subgroup Lattice</h4>
      <SubgroupLattice
        subgroups={subgroups}
        normalSubgroups={normalSubgroups}
        showNormalSubgroups={showNormalSubgroups}
        conjugacyClasses={conjugacyClasses}
        showConjugacyClasses={showConjugacyClasses}
        centerSubgroup={centerSubgroup}
        showCenterSubgroup={showCenterSubgroup}
        group={group}
      />
    </div>
  );
}
