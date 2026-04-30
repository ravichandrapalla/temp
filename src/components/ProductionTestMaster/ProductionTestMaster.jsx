import { useState, useRef, useMemo } from "react";
import FileUploaderSection from "./Components/FileUploaderSection";
import { parseExcelFile } from "./Components/parseExcelFile";
import CustomTanStackReactTable from "../common/TanStackTable";
import {
  ClipboardList,
  Layers2,
  CheckCircle,
  CircuitBoard,
  Check,
  InfoIcon,
} from "lucide-react";
import { Box, Button, Tooltip } from "@mui/material";
import GetButtons from "../common/ModalButtons";
import axios from "axios";
import MuiCustomSuccessModal from "../common/MuiCustomSuccessModal";
import { insertProductionTestMaster } from "../../utils/url";
import { generateExcelTemplate } from "./Components/generateExcelTemplate";

// --- 1. A Generic Editable Cell Component ---
const EditableCell = ({ value, onUpdate }) => {
  const [localValue, setLocalValue] = useState(value);

  // Sync local state if external data changes (e.g. new file upload)
  useMemo(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <input
      className="w-full bg-transparent border-none focus:ring-1 focus:ring-blue-400 outline-none px-1 rounded"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={() => onUpdate(localValue)} // Update parent only when user finishes typing
    />
  );
};

const REQUIRED_HEADERS = [
  "TestClause",
  "TestDescription",
  "TestType",
  "UIName",
  "Status",
];

const ProductionTestMaster = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [excelData, setExcelData] = useState([]);
  const fileInputRef = useRef(null);
  // MODEL
  const [successMessage, setSuccessMessage] = useState({});

  // --- 2. Function to update the master state ---
  const handleCellUpdate = (rowIndex, columnId, newValue) => {
    setExcelData((prevData) => {
      const newData = [...prevData];
      newData[rowIndex] = {
        ...newData[rowIndex],
        [columnId]: newValue,
      };
      return newData;
    });
  };

  // --- 3. Fixed Columns Definition (Matching your requirement) ---
  const columns = useMemo(() => {
    if (excelData.length === 0) return [];

    const createSizedContent = (width, content, align = "flex-start") => (
      <Box
        sx={{
          width: width,
          minWidth: width,
          display: "flex",
          justifyContent: align === "center" ? "center" : align,
          alignItems: "center",
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        {content}
      </Box>
    );

    return [
      {
        accessorKey: "TestClause",
        header: () => createSizedContent(100, "Test Clause", "center"),
        icon: <CircuitBoard size={14} />,
        size: 100,
        cell: ({ row }) =>
          createSizedContent(100, row.original.TestClause, "center"),
      },
      {
        accessorKey: "TestDescription",
        header: () => createSizedContent(300, "Test Description"),
        icon: <ClipboardList size={14} />,
        size: 300,
        cell: ({ row }) =>
          createSizedContent(300, row.original.TestDescription),
      },
      {
        accessorKey: "TestType",
        header: () => createSizedContent(100, "Test Type"),
        icon: <CheckCircle size={14} />,
        size: 150,
        cell: ({ row, column }) => (
          <Box sx={{ width: "100%", px: 1 }}>
            <EditableCell
              value={row.original.TestType}
              onUpdate={(val) => handleCellUpdate(row.index, column.id, val)}
            />
          </Box>
        ),
      },
      {
        accessorKey: "UIName",
        header: () => createSizedContent(300, "UI Name"),
        icon: <Layers2 size={14} />,
        size: 200,
        cell: ({ row, column }) => (
          <Box sx={{ width: "100%", px: 1 }}>
            <EditableCell
              value={row.original.UIName}
              onUpdate={(val) => handleCellUpdate(row.index, column.id, val)}
            />
          </Box>
        ),
      },
      {
        accessorKey: "Status",
        header: () => createSizedContent(100, "Status"),
        icon: <CheckCircle size={14} />,
        size: 120,
        cell: ({ row, column }) => (
          <Box sx={{ width: "100%", px: 1 }}>
            <EditableCell
              value={row.original.Status}
              onUpdate={(val) => handleCellUpdate(row.index, column.id, val)}
            />
          </Box>
        ),
      },
    ];
  }, [excelData]);

  const handleFileChange = (event) => {
    setError("");
    const file = event.target.files[0];
    if (file) {
      const fileExtension = file.name.split(".").pop().toLowerCase();
      if (!["xlsx", "xls", "csv"].includes(fileExtension)) {
        setError("Only Excel files (.xlsx, .xls, .csv) are allowed");
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setError("");
    setExcelData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    setError(""); // Reset error before starting
    if (selectedFile) {
      try {
        const data = await parseExcelFile(selectedFile);

        if (data.length === 0) {
          setError("The uploaded file is empty.");
          return;
        }

        // --- NEW: Validation Logic ---
        // We check the first row of the parsed data to see if all required keys exist
        const firstRowKeys = Object.keys(data[0]);

        // Find which required headers are missing from the file
        const missingHeaders = REQUIRED_HEADERS.filter(
          (header) => !firstRowKeys.includes(header),
        );

        if (missingHeaders.length > 0) {
          modal.show({
            header: "Invalid Excel Format",
            msg: `Invalid File Format. Missing columns: ${missingHeaders.join(", ")}`,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });

          handleClear();
          return;
        }

        // If validation passes
        setExcelData(data);
      } catch (err) {
        setError(err.message);
        console.error(err);
      }
    }
  };

  const handleTableSubmit = async () => {
    if (!excelData) return;
    try {
      const { data } = await axios.post(insertProductionTestMaster, excelData);
      if (data.Status === "OK") {
        setSuccessMessage({
          msg: `Data Uploaded Sucessfully`,
        });
      }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
    } finally {
      handleClear();
    }
  };

  const handleDownloadTemplate = () => {
    const headers = [
      "TestClause",
      "TestDescription",
      "TestType",
      "UIName",
      "Status",
    ];
    generateExcelTemplate("Production_Test_Master_Template", headers);
  };

  return (
    <div className="w-full px-10 pt-8 pb-4">
      <div className="relative w-full flex items-center justify-center mb-6 min-h-[40px]">
        {/* 1. The Centered Text */}
        <h2 className="text-2xl font-bold">PRODUCTION TEST MASTER</h2>

        {/* 2. The Right-Aligned Icon */}
        <div className="absolute right-0">
          <Tooltip title="Download Excel Template Format">
            <InfoIcon
              className="text-gray-700 hover:cursor-pointer"
              size={20}
              onClick={() => handleDownloadTemplate()}
            />
          </Tooltip>
        </div>
      </div>
      <FileUploaderSection
        selectedFile={selectedFile}
        error={error}
        onFileChange={handleFileChange}
        onClear={handleClear}
        onSubmit={handleSubmit}
        fileInputRef={fileInputRef}
      />
      {excelData.length > 0 ? (
        <>
          <CustomTanStackReactTable
            title={`PRODUCTION TEST MASTER`}
            columns={columns}
            rows={excelData}
            enableExcelDownload={true}
            headerBgColor="#1b5e20"
            headerTextColor="#ffffff"
            tableHeight="35vh"
          />
          <div className="text-center mt-5">
            <Button
              variant="contained"
              type="button"
              onClick={() => handleTableSubmit()}
            >
              <Check size={16} className="mr-2" />
              Submit
            </Button>
          </div>
        </>
      ) : (
        <div className="w-full bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-10 text-center text-gray-400 italic">
            Upload a file to see the parsed data.
          </div>
        </div>
      )}
      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
    </div>
  );
};

export default ProductionTestMaster;
