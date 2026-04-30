import React, { useRef, useEffect, useState, useMemo } from "react";
import Tree from "react-d3-tree";
import { Box } from "@mui/material";

/**
 * Traceability Tree – New API Compatible
 */

export default function TraceabilityD3Tree({
  pcbNodes: apiData,
  onPCBClick,
  onComponentsClick,
  setSelectedNode,
  selectedNode,
}) {
  const treeRef = useRef(null);

  const [size, setSize] = useState({ width: 600, height: 600 });

  useEffect(() => {
    if (treeRef.current) {
      const rect = treeRef.current.getBoundingClientRect();
      setSize({ width: rect.width, height: rect.height });
    }
  }, []);

  const handleClick = ({ nodeDatum }) => {
    const attr = nodeDatum?.attributes;
    console.log("attr -->", attr);
    if (!attr?.type) return;

    if (attr.type === "Components") {
      console.log("invoking comp");
      onComponentsClick?.(attr);
    } else {
      console.log("invoking pcb");
      onPCBClick?.(attr);
    }
  };
  const renderNode = ({ nodeDatum, toggleNode }) => {
    const isCollapsed = nodeDatum.__rd3t?.collapsed;
    const hasChildren = nodeDatum.children?.length > 0;

    const bgColor =
      nodeDatum.attributes?.type === "Components"
        ? "#7f6b36"
        : hasChildren
        ? isCollapsed
          ? "#455a64"
          : "#2d5572"
        : "#78909c";

    return (
      <foreignObject width={180} height={80} x={-90} y={-30}>
        <Box
          onClick={(e) => {
            e.stopPropagation();
            setSelectedNode(nodeDatum.__rd3t);
            // ✅ ONLY selection / API call
            handleClick({ nodeDatum });
          }}
          sx={{
            bgcolor: selectedNode === nodeDatum.__rd3t ? "green" : bgColor,
            color: "#fff",
            borderRadius: "12px",
            textAlign: "center",
            fontSize: "12px",
            p: 1,
            cursor: "pointer",
            display: "flex",
            // flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            columnGap: "1rem",
            // boxShadow:
            //   selectedNode === nodeDatum.__rd3t
            //     ? `0 0px 1px 3px ${bgColor}`
            //     : `0 0px 1px 3px ${bgColor}`,
            whiteSpace: "pre-line",
          }}
        >
          {/* Label */}

          <div>{nodeDatum.name}</div>

          {/* 👇 Separate collapse control */}
          {hasChildren && nodeDatum.attributes?.type === "PCB" && (
            <div
              onClick={(e) => {
                e.stopPropagation(); // ⛔ prevents API click
                toggleNode(); // ✅ only collapse
              }}
              style={{
                fontSize: "10px",
                marginTop: 4,
                opacity: 0.85,
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              {isCollapsed ? "▶" : "▼"}
            </div>
          )}
        </Box>
      </foreignObject>
    );
  };

  /**
   * Recursively convert API node ? D3 node
   */
  const buildNode = (data) => {
    const node = data;

    if (!node) return null;
    console.log("node is --> ", node);
    const isVirtual = node.isVirtual === true;

    const d3Node = {
      name: node.key ? `${node.key}\n${node.uniqueItemId}` : node.unitName,
      attributes: {
        ...node,
        type: "PCB",
      },
      children: [],
    };

    // Recurse children
    if (Array.isArray(node.children)) {
      d3Node.children = node.children.map(buildNode).filter(Boolean);
    }

    // Add Components leaf (only for real HW nodes)
    if (!isVirtual && node.uniqueItemId) {
      d3Node.children.push({
        name: "Components",
        attributes: {
          type: "Components",
          uniqueItemId: node.uniqueItemId,
          unitName: node.unitName,
          modelId: node.modelId,
          sbuId: node.sbuId,
          prodYear: node.prodYear,
          prodId: node.prodId,
          key: node.key,
        },
        children: [],
      });
    }

    return d3Node;
  };

  // const treeData = apiData ? [buildNode(apiData)] : [];
  const treeData = useMemo(() => {
    return apiData ? [buildNode(apiData)] : [];
  }, [apiData]);
  console.log("api data ", treeData);
  return (
    <Box
      ref={treeRef}
      sx={{
        width: "100%",
        height: "50vh",
        bgcolor: "#eafafa",
        borderRadius: "10px",
        mt: 3,
        overflow: "hidden",
      }}
    >
      {treeData[0].attributes?.key ? (
        <Tree
          data={treeData}
          orientation="vertical"
          translate={{ x: size.width / 2, y: 80 }}
          separation={{ siblings: 2, nonSiblings: 2 }}
          zoom={1}
          minZoom={1}
          maxZoom={1}
          zoomable={true}
          draggable={true}
          collapsible
          panOnDrag={true}
          allowForeignObjects
          renderCustomNodeElement={renderNode}
          nodeSize={{ x: 100, y: 120 }}
          pathFunc="step"
        />
      ) : null}
    </Box>
  );
}
