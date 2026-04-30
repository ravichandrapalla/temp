import React from "react";
import { parseOSD } from "./osdParser";
import { Link } from "@mui/material";

const OSDCell = ({ row, onOSDClick }) => {
  const parts = parseOSD(row.original);
  const {
    hyperLinkConfig,
    hyperLinkPcb,
    hyperLinkSmf,
    hyperLinkMcId,
    showDetails,
    hyperLinkCid,
  } = row.original;
  const isActive =
    hyperLinkConfig ||
    hyperLinkPcb ||
    hyperLinkSmf ||
    hyperLinkMcId ||
    showDetails;
  console.log("parts --> ", isActive);
  console.log("unformatted value ---->", parts);

  if (showDetails) {
    return (
      <Link
        underline="hover"
        className="text-blue-500 cursor-pointer ml-1"
        onClick={() =>
          onOSDClick(
            { type: "REWORK", value: parts.optionalFullRow },
            row.original
          )
        }
      >
        Show Details
      </Link>
    );
  }
  if (hyperLinkCid) {
    return (
      <div className="flex flex-col gap-1">
        {parts.map((p, i) => (
          <div key={i}>
            {p.key && <span>{p.key} : </span>}
            {isActive !== 0 ? (
              <Link
                underline="hover"
                className="text-blue-500 cursor-pointer ml-1"
                onClick={() =>
                  onOSDClick(
                    { type: "CONFIG", value: p.value },
                    { ...row.original, osd: p.value }
                  )
                }
              >
                {p.value}
              </Link>
            ) : (
              <p className="text-black">{p.value}</p>
            )}
          </div>
        ))}
      </div>
      // <Link
      //   underline="hover"
      //   className="text-blue-500 cursor-pointer ml-1"
      //   onClick={() =>
      //     onOSDClick(
      //       { type: "CONFIG", value: parts.optionalFullRow },
      //       row.original
      //     )
      //   }
      // >
      //   Show Details
      // </Link>
    );
  }

  if (!parts.length)
    return <p className="text-black">{row.original.osd || "NA"}</p>;

  return (
    <div className="flex flex-col gap-1">
      {parts.map((p, i) => (
        <div key={i}>
          {p.key && <span>{p.key} : </span>}
          {isActive !== 0 ? (
            <Link
              underline="hover"
              className="text-blue-500 cursor-pointer ml-1"
              onClick={() => onOSDClick(p, row.original)}
            >
              {p.value}
            </Link>
          ) : (
            <p className="text-black">{p.value}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default OSDCell;
