// components/table/RowActions.jsx
import React from "react";
import { IconButton, Tooltip, Box } from "@mui/material";
import { Pencil, Trash2, Eye } from "lucide-react";

const RowActions = ({ onEdit, onDelete, onView, isEditing = false }) => {
  return (
    <Box sx={{ display: "flex", gap: 1 }}>
      {/* Edit */}
      {onEdit && (
        <Tooltip title={isEditing ? "Save" : "Edit"}>
          <IconButton size="small" onClick={onEdit}>
            <Pencil size={18} />
          </IconButton>
        </Tooltip>
      )}

      {/* View */}
      {onView && (
        <Tooltip title="View Details">
          <IconButton size="small" onClick={onView}>
            <Eye size={18} />
          </IconButton>
        </Tooltip>
      )}

      {/* Delete */}
      {onDelete && (
        <Tooltip title="Delete">
          <IconButton size="small" color="error" onClick={onDelete}>
            <Trash2 size={18} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export default RowActions;
