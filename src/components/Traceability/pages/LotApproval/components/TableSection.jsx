import { Box, Card } from "@mui/material";
import { useMemo } from "react";
import {
  CheckCircle,
  CircuitBoard,
  ClipboardList,
  Hash,
  Layers2,
  LayoutGrid,
  MessageSquare,
} from "lucide-react";
import StatusCell from "./StatusCell";
import RemarksCell from "./RemarksCell";
import CustomTanStackReactTable from "../../../../common/TanStackTable";

const TableSection = ({
  rowDetails,
  isFormDisabled,
  onStatusChange,
  onRemarksBlur,
  setFinalStatus,
  finalStatus,
  selectedRowDisable,
}) => {
  // Memoized columns
  const columns = useMemo(
    () => [
      {
        accessorKey: "SlNo",
        header: "SeqNo",
        icon: <Hash size={14} />,
        size: 80,
        cell: ({ row }) => (
          <Box className="flex justify-center">{row.original.SlNo}</Box>
        ),
      },
      {
        accessorKey: "Category",
        header: "Category",
        icon: <LayoutGrid size={14} />,
        size: 120,
      },
      {
        accessorKey: "TestClause",
        header: "TestClause",
        icon: <CircuitBoard size={14} />,
        size: 150,
        cell: ({ row }) => (
          <Box className="flex justify-center">{row.original.TestClause}</Box>
        ),
      },
      {
        accessorKey: "TestDescription",
        header: "TestName",
        icon: <ClipboardList size={14} />,
        size: 200,
      },
      {
        accessorKey: "TestType",
        header: "TestType",
        icon: <Layers2 size={14} />,
        size: 120,
        cell: ({ row }) => (
          <Box className="flex justify-center">{row.original.TestType}</Box>
        ),
      },
      {
        accessorKey: "UnitName",
        header: "UnitType",
        icon: <Layers2 size={14} />,
        size: 120,
        // cell: ({ row }) => (
        //   <Box className="flex justify-center">{row.original.UnitName}</Box>
        // ),
      },
      {
        accessorKey: "Status",
        header: "Status",
        icon: <CheckCircle size={14} />,

        cell: ({ row }) => {
          const hasInitialStatus =
            selectedRowDisable[row.original.SlNo] === "A" ||
            selectedRowDisable[row.original.SlNo] === "R";

          return (
            <StatusCell
              rowData={row.original}
              isFormDisabled={isFormDisabled || hasInitialStatus}
              onStatusChange={onStatusChange}
            />
          );
        },
        size: 150,
      },
      {
        accessorKey: "Remarks",
        header: "Remarks",
        icon: <MessageSquare size={14} />,
        cell: ({ row }) => {
          const hasInitialStatus =
            selectedRowDisable[row.original.SlNo] === "A" ||
            selectedRowDisable[row.original.SlNo] === "R";
          return (
            <RemarksCell
              value={row.original.Remarks}
              disabled={isFormDisabled || hasInitialStatus}
              onBlur={(val) => onRemarksBlur(row.original, val)}
              rowId={row.original.SlNo}
            />
          );
        },
        size: 250,
      },
    ],
    [isFormDisabled, onStatusChange, onRemarksBlur, selectedRowDisable],
  );

  // Memoized table counts
  const tableCounts = useMemo(() => {
    const acceptedCount = rowDetails.filter((row) => row.Status === "A").length;
    const rejectedCount = rowDetails.filter((row) => row.Status === "R").length;
    const pendingCount = rowDetails.filter(
      (row) => !row.Status || row.Status === "",
    ).length;
    const totalCount = rowDetails.length;

    let lotStatus;

    if (totalCount === 0) {
      lotStatus = "Empty";
    } else if (pendingCount > 0) {
      lotStatus = "Partial";
    } else if (acceptedCount === totalCount) {
      lotStatus = "Accepted";
    } else if (rejectedCount > 0) {
      lotStatus = "Rejected";
    } else {
      lotStatus = "Pending";
    }

    setFinalStatus(lotStatus);

    return {
      acceptedCount,
      rejectedCount,
      pendingCount,
      totalCount,
      lotStatus,
    };
  }, [rowDetails, setFinalStatus, finalStatus]);

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
      style={{
        marginTop: "1rem",
        width: "100%",
        position: "relative",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <CustomTanStackReactTable
        title="LOT APPROVAL STATUS REPORT"
        columns={columns}
        rows={rowDetails}
        enableSearch={true}
        enableSearchFilter={true}
        enableSorting={false}
        tableHeight="50vh"
        rowHoverBgColor="#f5f5f5"
        memoizeRows={true}
        // enableDownload={true}
      />

      <Box className="flex w-full justify-evenly items-center h-10">
        <div className="font-semibold text-blue-400">
          Total Count : <span>{tableCounts.totalCount}</span>
        </div>
        <div className="font-semibold text-blue-400">
          Accepted : <span>{tableCounts.acceptedCount}</span>
        </div>
        <div className="font-semibold text-blue-400">
          Rejected : <span>{tableCounts.rejectedCount}</span>
        </div>
        <div className="font-semibold text-blue-400">
          Lot Status : <span>{tableCounts.lotStatus}</span>
        </div>
      </Box>
    </Card>
  );
};

export default TableSection;
