import React from "react";
import { Button } from "@mui/material";
import { CloudUpload, Clear, Send, ErrorOutline } from "@mui/icons-material";

const FileUploaderSection = ({
  selectedFile,
  error,
  onFileChange,
  onClear,
  onSubmit,
  fileInputRef,
  allowedExtensions = ".xlsx, .xls, .csv",
}) => {
  return (
    <div className="flex flex-col md:flex-row items-center gap-6 p-5">
      {/* 1. Upload Area */}
      <div className="w-full md:w-80">
        <label
          htmlFor="file-upload"
          className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer transition-all
              ${selectedFile ? "border-green-500 bg-green-50" : "border-gray-300 bg-white hover:bg-gray-100"} 
              ${error ? "border-red-500 bg-red-50" : ""}`}
        >
          <div className="flex items-center space-x-3 px-4">
            <CloudUpload
              className={selectedFile ? "text-green-600" : "text-gray-400"}
              fontSize="medium"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-700 truncate">
                {selectedFile ? selectedFile.name : "Select Excel File"}
              </p>
              <p className="text-xs text-gray-500">
                {allowedExtensions.replace(/\./g, "")}
              </p>
            </div>
          </div>
          <input
            id="file-upload"
            type="file"
            className="hidden"
            ref={fileInputRef}
            onChange={onFileChange}
            accept={allowedExtensions}
          />
        </label>

        {/* Inline Error Message */}
        {error && (
          <div className="flex items-center mt-2 text-red-600 animate-pulse">
            <ErrorOutline fontSize="small" className="mr-1" />
            <span className="text-xs font-medium">{error}</span>
          </div>
        )}
      </div>

      {/* 2. Button Group */}
      <div className="flex items-center gap-4">
        <Button
          variant="outlined"
          color="error"
          startIcon={<Clear />}
          onClick={onClear}
          disabled={!selectedFile}
          className="hover:bg-red-600 hover:text-white"
          sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
        >
          Clear
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Send />}
          onClick={onSubmit}
          disabled={!selectedFile}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            px: 4,
            backgroundColor: "#2563eb",
            "&:hover": { backgroundColor: "#1d4ed8" },
          }}
        >
          Upload
        </Button>
      </div>
    </div>
  );
};

export default FileUploaderSection;
