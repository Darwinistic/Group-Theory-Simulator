import React, { useMemo, useState, useCallback, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  MarkerType,
} from "reactflow";
import dagre from "dagre";

import "reactflow/dist/style.css";

// Helper: create a stable key for subgroup with unique sorted elements
function subgroupKey(subgroup) {
  const elStrs = subgroup.elements.map((el) =>
    Array.isArray(el) ? el.join(",") : el.toString()
  );
  const uniqueEls = Array.from(new Set(elStrs));
  uniqueEls.sort();
  return uniqueEls.join("|");
}

// Check strict subset (A ⊂ B) with unique element handling
function isStrictSubset(A, B) {
  if (A.length >= B.length) return false;

  const setB = new Set(
    B.map((el) => (Array.isArray(el) ? el.join(",") : el.toString()))
  );

  const uniqueA = Array.from(
    new Set(A.map((el) => (Array.isArray(el) ? el.join(",") : el.toString())))
  );

  return uniqueA.every((elStr) => setB.has(elStr));
}

// Compute cover relations (edges) with edges from bigger subgroup → smaller subgroup
function computeCoverRelations(groups) {
  const uniqueMap = new Map();
  groups.forEach((g) => {
    uniqueMap.set(subgroupKey(g), g);
  });
  const uniqueGroups = Array.from(uniqueMap.values());

  // For quick access by index
  const n = uniqueGroups.length;

  // Precompute subset relations in adjacency matrix
  // adjMatrix[i][j] = true if i covers j (i > j and no subgroup strictly in between)
  const adjMatrix = Array(n)
    .fill(null)
    .map(() => Array(n).fill(false));

  // Determine which subgroups are subsets of others
  // For i != j, check if uniqueGroups[i] > uniqueGroups[j] (i.e. j ⊂ i)
  for (let i = 0; i < n; i++) {
    const A = uniqueGroups[i].elements;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const B = uniqueGroups[j].elements;

      // Check if B is a strict subset of A (B ⊂ A)
      if (isStrictSubset(B, A)) {
        adjMatrix[i][j] = true;
      }
    }
  }

  // Remove transitive edges:
  // If i -> k and k -> j, then remove i -> j (not cover)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (adjMatrix[i][j]) {
        for (let k = 0; k < n; k++) {
          if (adjMatrix[i][k] && adjMatrix[k][j]) {
            adjMatrix[i][j] = false;
            break;
          }
        }
      }
    }
  }

  // Collect edges from i to j where adjMatrix[i][j] = true
  const edges = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (adjMatrix[i][j]) {
        // Edge from bigger (i) to smaller (j)
        edges.push({ from: i, to: j });
      }
    }
  }

  return { uniqueGroups, edges };
}

// Label generator with order, parents, children info
function subgroupLabelWithCounts(
  subgroup,
  order,
  parentCount,
  childCount,
  isCenter
) {
  const baseLabel =
    subgroup.elements.length === 1
      ? "Identity"
      : subgroup.elements.length > 10
      ? `Subgroup with (${subgroup.elements.length} elements)`
      : subgroup.elements
          .map((el) => (Array.isArray(el) ? el.join(",") : el.toString()))
          .join(", ");
  return `${baseLabel}${
    isCenter ? " (Central)" : ""
  }\nOrder: ${order}\nParents: ${parentCount}, Children: ${childCount}`;
}

const nodeWidth = 250;
const nodeHeight = 80;

// Layout function: converts nodes and edges to positioned elements
// NOTE: create a new dagre graph each time to avoid shared-state race conditions
function getLayoutedElements(nodes, edges, direction = "TB") {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = g.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
      data: {
        ...node.data,
        label: node.data.label,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}

// Distinct pastel colors for conjugacy classes
const conjugacyColors = [
  "#FFCDD2",
  "#F8BBD0",
  "#E1BEE7",
  "#D1C4E9",
  "#C5CAE9",
  "#BBDEFB",
  "#B3E5FC",
  "#B2EBF2",
  "#B2DFDB",
  "#C8E6C9",
  "#DCEDC8",
  "#F0F4C3",
  "#FFF9C4",
  "#FFECB3",
  "#FFE0B2",
  "#FFCCBC",
];

//
// Debounce helper with leading & trailing support (minimal implementation)
// returns { call, cancel } where call(...) invokes the debounced function
//
function makeDebounced(
  fn,
  wait = 220,
  options = { leading: true, trailing: true }
) {
  let timer = null;
  let lastArgs = null;
  let leadingCalled = false;

  function cancel() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    lastArgs = null;
    leadingCalled = false;
  }

  function call(...args) {
    lastArgs = args;

    // Leading call
    if (options.leading && !leadingCalled) {
      leadingCalled = true;
      fn(...args);
    }

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      // trailing call uses the most recent args
      if (options.trailing && lastArgs) {
        fn(...lastArgs);
      }
      lastArgs = null;
      leadingCalled = false;
    }, wait);
  }

  return { call, cancel };
}

const SubgroupLatticeFlow = ({
  subgroups,
  normalSubgroups = [],
  showNormalSubgroups = false,
  conjugacyClasses = [],
  showConjugacyClasses = false,
  group = null, // expects an object with identity element string in group.identity
  showCenterSubgroup = false,
  centerSubgroup = [],
  // optional prop to tune debounce delay
  hoverDebounceMs = 120,
}) => {
  // hoveredNodeId is the "committed" hover state (what's actually highlighted)
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  // keep a ref to the latest hovered id for use in callbacks
  const hoveredRef = useRef(null);
  hoveredRef.current = hoveredNodeId;

  // Precompute normal subgroup keys for quick lookup
  const normalKeys = useMemo(() => {
    if (!normalSubgroups.length) return new Set();
    return new Set(normalSubgroups.map(subgroupKey));
  }, [normalSubgroups]);

  // uniqueGroups and edges as before
  const { uniqueGroups, edges: coverEdges } = useMemo(() => {
    if (!subgroups || subgroups.length === 0)
      return { uniqueGroups: [], edges: [] };
    return computeCoverRelations(subgroups);
  }, [subgroups]);

  // Compute parents and children count for each node (with edges from bigger -> smaller)
  const parentCounts = new Array(uniqueGroups.length).fill(0);
  const childCounts = new Array(uniqueGroups.length).fill(0);

  // For fast lookup of edges connected to nodes
  const parentsMap = new Map(); // nodeId => Set of parent nodeIds
  const childrenMap = new Map(); // nodeId => Set of children nodeIds

  uniqueGroups.forEach((_, i) => {
    parentsMap.set(i.toString(), new Set());
    childrenMap.set(i.toString(), new Set());
  });

  coverEdges.forEach(({ from, to }) => {
    parentCounts[to]++;
    childCounts[from]++;
    parentsMap.get(to.toString()).add(from.toString());
    childrenMap.get(from.toString()).add(to.toString());
  });

  // Map subgroup keys to node index for quick lookup
  const subgroupKeyToIndex = useMemo(() => {
    const map = new Map();
    uniqueGroups.forEach((sg, i) => {
      map.set(subgroupKey(sg), i);
    });
    return map;
  }, [uniqueGroups]);

  // Prepare conjugacy class coloring map: node index => color
  const conjugacyColorMap = useMemo(() => {
    if (
      !showConjugacyClasses ||
      !conjugacyClasses.length ||
      !group ||
      !group.identity
    )
      return new Map();

    const identityStr = Array.isArray(group.identity)
      ? group.identity.join(",")
      : group.identity.toString();

    const colorMap = new Map();
    let colorIndex = 0;

    conjugacyClasses.forEach((cls) => {
      if (cls.length < 2) return; // ignore trivial classes

      const assignedColor =
        conjugacyColors[colorIndex % conjugacyColors.length];
      colorIndex++;

      // Prepare a set of conjugacy class elements (string form) except identity
      const clsSet = new Set(
        cls
          .filter((el) => {
            const elStr = Array.isArray(el) ? el.join(",") : el.toString();
            return elStr !== identityStr;
          })
          .map((el) => (Array.isArray(el) ? el.join(",") : el.toString()))
      );

      if (clsSet.size === 0) return;

      for (let [key, nodeIndex] of subgroupKeyToIndex.entries()) {
        const subgroup = uniqueGroups[nodeIndex];
        const subgroupSet = new Set(
          subgroup.elements.map((el) =>
            Array.isArray(el) ? el.join(",") : el.toString()
          )
        );

        const intersects = Array.from(clsSet).some((elStr) =>
          subgroupSet.has(elStr)
        );

        if (intersects && !colorMap.has(nodeIndex)) {
          colorMap.set(nodeIndex, assignedColor);
        }
      }
    });

    return colorMap;
  }, [
    conjugacyClasses,
    subgroupKeyToIndex,
    uniqueGroups,
    showConjugacyClasses,
    group,
  ]);

  // Prepare a set of strings for center subgroup elements
  const centerSubgroupSet = useMemo(() => {
    if (!showCenterSubgroup || !centerSubgroup.length) return new Set();
    return new Set(
      centerSubgroup.map((el) =>
        Array.isArray(el) ? el.join(",") : el.toString()
      )
    );
  }, [centerSubgroup, showCenterSubgroup]);

  // Build nodes with conditional styling for normal subgroups, conjugacy class colors, center subgroup label, and hover highlights
  const nodes = useMemo(() => {
    return uniqueGroups.map((sg, i) => {
      const key = subgroupKey(sg);
      const isNormal = showNormalSubgroups && normalKeys.has(key);
      const conjugacyColor = conjugacyColorMap.get(i);

      const subgroupSet = new Set(
        sg.elements.map((el) =>
          Array.isArray(el) ? el.join(",") : el.toString()
        )
      );
      let containsCenter = false;
      if (showCenterSubgroup && centerSubgroupSet.size > 0) {
        containsCenter = Array.from(centerSubgroupSet).every((elStr) =>
          subgroupSet.has(elStr)
        );
      }

      // Hover highlights will be handled in ReactFlow callbacks, so here just normal style
      const idStr = i.toString();

      return {
        id: idStr,
        data: {
          label: subgroupLabelWithCounts(
            sg,
            sg.elements.length,
            parentCounts[i],
            childCounts[i],
            containsCenter
          ),
        },
        position: { x: 0, y: 0 },
        style: {
          padding: 10,
          border: isNormal ? "3px solid #e91e63" : "2px solid #4a90e2",
          backgroundColor: conjugacyColor
            ? conjugacyColor
            : isNormal
            ? "#fce4ec"
            : "white",
          borderRadius: 10,
          fontSize: 12,
          whiteSpace: "pre-line",
          width: nodeWidth,
          height: nodeHeight,
          overflowWrap: "break-word",
          boxShadow: isNormal
            ? "0 0 12px rgba(233,30,99,0.6)"
            : "0 2px 6px rgba(74,144,226,0.3)",
          cursor: "default",
          transition: "all 0.3s ease",
        },
      };
    });
  }, [
    uniqueGroups,
    normalKeys,
    showNormalSubgroups,
    conjugacyColorMap,
    parentCounts,
    childCounts,
    centerSubgroupSet,
    showCenterSubgroup,
  ]);

  // ---------------------
  // Debounced hover logic
  // ---------------------
  // We keep two debounced functions:
  //  - showHover: leading:true so the first hover highlights immediately
  //  - hideHover: trailing:true to delay clearing the hover so quick re-entry cancels it
  const showDebouncedRef = useRef(null);
  const hideDebouncedRef = useRef(null);

  if (!showDebouncedRef.current) {
    showDebouncedRef.current = makeDebounced(
      (nodeId) => {
        // commit hover immediately (leading call)
        setHoveredNodeId(nodeId);
      },
      hoverDebounceMs,
      { leading: true, trailing: true }
    );
  }
  if (!hideDebouncedRef.current) {
    hideDebouncedRef.current = makeDebounced(
      () => {
        // trailing call: clear hover after delay
        setHoveredNodeId(null);
      },
      hoverDebounceMs,
      { leading: false, trailing: true }
    );
  }

  // Event handlers (stable references)
  const handleNodeMouseEnter = useCallback((event, node) => {
    // Cancel any pending hide so quick re-entry will keep highlight
    hideDebouncedRef.current.cancel?.();
    showDebouncedRef.current.call(node.id);
  }, []);

  const handleNodeMouseLeave = useCallback(() => {
    // Start the delayed hide; this leaves the current rendering visible until the delay expires
    showDebouncedRef.current.cancel?.(); // cancel any trailing show
    hideDebouncedRef.current.call();
  }, []);

  // Highlight nodes on hover: hovered node green, parents orange, children blue
  const nodesWithHighlight = useMemo(() => {
    if (!hoveredNodeId) return nodes;

    return nodes.map((node) => {
      const isHovered = node.id === hoveredNodeId;
      const parentsSet = parentsMap.get(hoveredNodeId) ?? new Set();
      const childrenSet = childrenMap.get(hoveredNodeId) ?? new Set();
      const isParent = parentsSet.has(node.id);
      const isChild = childrenSet.has(node.id);

      let borderColor = node.style.border;
      let boxShadow = node.style.boxShadow;

      if (isHovered) {
        borderColor = "3px solid #4caf50"; // green
        boxShadow = "0 0 15px 3px rgba(76,175,80,0.8)";
      } else if (isParent) {
        borderColor = "3px solid #ff9800"; // orange
        boxShadow = "0 0 12px rgba(255,152,0,0.7)";
      } else if (isChild) {
        borderColor = "3px solid #2196f3"; // blue
        boxShadow = "0 0 12px rgba(33,150,243,0.7)";
      }

      return {
        ...node,
        style: {
          ...node.style,
          border: borderColor,
          boxShadow: boxShadow,
          cursor: "pointer",
          transition: "all 0.3s ease",
        },
      };
    });
  }, [nodes, hoveredNodeId, parentsMap, childrenMap]);

  // Highlight edges on hover
  const edges = useMemo(() => {
    return coverEdges.map(({ from, to }, i) => {
      const isConnectedToHovered =
        hoveredNodeId === from.toString() || hoveredNodeId === to.toString();

      return {
        id: `e${from}-${to}`,
        source: from.toString(),
        target: to.toString(),
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        animated: isConnectedToHovered,
        style: {
          stroke: isConnectedToHovered ? "#f44336" : "#4a90e2",
          transition: "stroke 0.3s ease",
        },
        type: "smoothstep",
      };
    });
  }, [coverEdges, hoveredNodeId]);

  // Get layouted elements with dagre (direction Top to Bottom, bigger → smaller)
  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    // avoid computing layout on empty nodes
    if (!nodesWithHighlight || nodesWithHighlight.length === 0) {
      return { nodes: [], edges: [] };
    }
    return getLayoutedElements(nodesWithHighlight, edges, "TB");
  }, [nodesWithHighlight, edges]);

  if (uniqueGroups.length === 0) {
    return <div>No subgroups to display.</div>;
  }

  return (
    <div
      style={{
        height: "700px",
        width: "100%",
        border: "1px solid #ddd",
        borderRadius: 12,
        backgroundColor: "#f5f7fa",
        padding: 20,
        boxSizing: "border-box",
      }}
    >
      <ReactFlow
        nodes={layoutedNodes}
        edges={layoutedEdges}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        zoomOnScroll={true}
        zoomOnPinch={true}
        panOnDrag={true}
        attributionPosition="bottom-left"
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
      >
        <Background gap={16} />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};

export default SubgroupLatticeFlow;
