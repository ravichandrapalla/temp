import { useMemo } from "react";
import AttachmentsCell from "./AttachmentsCell";
import CustomTanStackReactTable from "../../../../common/TanStackTable";
import {
  CheckCircle,
  CircuitBoard,
  ClipboardList,
  Hash,
  LayoutGrid,
  Paperclip,
} from "lucide-react";
import { Box, Checkbox } from "@mui/material";

const RcaSection = ({
  rowDetails,
  onRefreshTable,
  payload,
  isFormDisabled,
}) => {
  // Use rcaStatus directly from rowDetails
  const RcaDetailColumns = useMemo(
    () => [
      {
        accessorKey: "SlNo",
        header: "SeqNo",
        icon: <Hash size={14} />,
        cell: ({ row }) => (
          <Box className="flex justify-center">{row.original.SlNo}</Box>
        ),
      },
      {
        accessorKey: "Category",
        header: "Category",
        icon: <LayoutGrid size={14} />,
      },
      {
        accessorKey: "TestClause",
        header: "TestClause",
        icon: <CircuitBoard size={14} />,
        cell: ({ row }) => (
          <Box className="flex justify-center">{row.original.TestClause}</Box>
        ),
      },
      {
        accessorKey: "TestDescription",
        header: "TestName",
        icon: <ClipboardList size={14} />,
      },
      {
        accessorKey: "RCAStatus",
        header: "RCA Status",
        icon: <CheckCircle size={14} />,
        cell: ({ row }) => {
          const rcaStatus = row.original.RCAStatus;
          return (
            <Box className="flex justify-center">
              <Checkbox
                checked={rcaStatus === "Y"}
                disabled={true}
                size="small"
              />
            </Box>
          );
        },
      },
      {
        accessorKey: "RCAData",
        header: "Attachments",
        icon: <Paperclip size={14} />,
        cell: ({ row }) => {
          const rcaStatus = row.original.RCAStatus;
          return (
            <AttachmentsCell
              row={row}
              rcaStatus={rcaStatus}
              onUploadSuccess={onRefreshTable}
              payload={payload}
              tableDisabled={isFormDisabled}
            />
          );
        },
        size: 100,
      },
    ],
    [onRefreshTable] // No need to depend on state here since rcaStatus is directly in row data
  );

  return (
    <CustomTanStackReactTable
      title="RCA DETAILS UPLOAD"
      columns={RcaDetailColumns}
      rows={rowDetails}
      enableSearch={false}
      enableSorting={false}
      enableSearchFilter={false}
      tableHeight="30vh"
      rowHoverBgColor="#f5f5f5"
    />
  );
};

export default RcaSection;
