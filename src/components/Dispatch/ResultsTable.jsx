import React, { useEffect, useState } from "react";
import { Box } from "@mui/material";
import CustomTanStackReactTable from "../common/TanStackTable";
import getDatabaseServerTime from "../common/GetServerTimeDataBaseFormate";
import GetButtons from "../common/ModalButtons";

const ResultsTable = ({ data, loading }) => {
  const [time, setTime] = useState();
  // Define columns for the table
  const columns = [
    {
      id: "UniqueItemId",
      accessorKey: "UniqueItemId",
      header: "Unit SLNo",
      size: 200,
    },
    {
      id: "UnitName",
      accessorKey: "UnitName",
      header: "Type",
      size: 150,
    },
    {
      id: "CrtdDt",
      accessorKey: "CrtdDt",
      header: "Dispatch Datetime",
      size: 100,
    },
    {
      id: "BoxNo",
      accessorKey: "BoxNo",
      header: "BoxNo",
      size: 120,
    },
    {
      id: "WHNo",
      accessorKey: "WHNo",
      header: "WHNo",
      size: 100,
    },
  ];
  useEffect(() => {
    const getServerTime = async () => {
      try {
        const serverTime = await getDatabaseServerTime();
        if (serverTime) {
          setTime(serverTime);
        }
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    };

    getServerTime();
  }, []);

  // Show loading state
  if (loading) {
    return (
      <Box sx={{ width: "100%" }}>
        <CustomTanStackReactTable
          title="Loading Report Data..."
          columns={columns}
          rows={[]}
          loading={true}
          enablePagination={true}
          enableDownload={true}
          pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ width: "100%" }}>
      <CustomTanStackReactTable
        dateAndTime={`Genrated DateTime : ${time}`}
        title={"Dispatch Report"}
        columns={columns}
        rows={data}
        tableHeight="50vh"
        tableWidth="100%"
        headerBgColor="#1976d2"
        headerTextColor="#ffffff"
        rowHoverBgColor="#f5f5f5"
        // Enable all required features
        enableSearch={true}
        enableSorting={false}
        enableSearchFilter={true}
        enableDownload={false}
        enableExcelDownload={true}
        enablePagination={true}
        pageSizeOptions={[5, 10, 15, 20, 25, 50, 100]}
        searchDelay={500}
      />
    </Box>
  );
};

export default React.memo(ResultsTable);
