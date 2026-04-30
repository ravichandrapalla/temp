import { IconButton, CircularProgress } from "@mui/material";
import { useRef, memo, useState, useCallback } from "react";
import { DownloadIcon, Upload } from "lucide-react";
import GetButtons from "../../../../common/ModalButtons";
import axios from "axios";
import { submitRCAData } from "../../../../../utils/url";

// Attachments Cell Component - Simplified with API-driven state
const AttachmentsCell = memo(
  ({ row, rcaStatus, onUploadSuccess, payload, tableDisabled }) => {
    const fileInputRef = useRef(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    /**
     * Handles file upload with proper FormData payload
     * After success, triggers parent to refresh table data
     */
    const handleFileSelect = useCallback(
      async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file is PDF
        if (file.type !== "application/pdf") {
          modal.show({
            header: "WRONG PDF FORMAT",
            msg: "Please upload only PDF files",
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          return;
        }

        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes
        if (file.size > MAX_FILE_SIZE) {
          modal.show({
            header: "Error",
            msg: "File size must be less than 10MB",
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          return;
        }

        setIsUploading(true);

        try {
          const userDetails = payload();

          const fd = new FormData();
          fd.append("sbuId", userDetails.sbuId);
          fd.append("unitId", userDetails.unitId);
          fd.append("prodYear", userDetails.prodYear);
          fd.append("operatorId", userDetails.operatorId);
          fd.append("lotNumber", userDetails.lotNumber);
          fd.append("unitName", userDetails.unitName);
          fd.append("TestDescription", row.original.TestDescription);
          fd.append("RCAStatus", "Y");
          fd.append("RCAData", file);
          fd.append("isDownload", false);

          const { data } = await axios.post(submitRCAData, fd);

          if (data.Status === "OK") {
            if (onUploadSuccess) {
              onUploadSuccess();
            }
          }
        } catch (error) {
          const showMessage = error?.response?.data?.ShowMessage;
          const { msgHeader, msg, msgType } = showMessage;
          modal.show({
            header: msgHeader,
            msg: msg,
            status: "error",
            footer: <GetButtons btnCode={msgType} />,
          });
        } finally {
          setIsUploading(false);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        }
      },
      [row.original, onUploadSuccess, payload]
    );

    /**
     * Handles PDF download from binary API response
     * Converts binary data to PDF and triggers download
     */
    const handleDownload = useCallback(async () => {
      try {
        const userDetails = payload();

        const fd = new FormData();
        fd.append("sbuId", userDetails.sbuId);
        fd.append("unitId", userDetails.unitId);
        fd.append("prodYear", userDetails.prodYear);
        fd.append("operatorId", userDetails.operatorId);
        fd.append("lotNumber", userDetails.lotNumber);
        fd.append("unitName", userDetails.unitName);
        fd.append("TestDescription", row.original.TestDescription);
        fd.append("RCAStatus", "Y");
        fd.append("isDownload", true);

        const res = await axios.post(submitRCAData, fd);

        // Extract binary data
        const binaryData = res?.data?.pdfData || null;

        if (!binaryData) {
          modal.show({
            header: "PDF NOT DOWNLOADED",
            msg: "No PDF binary data received from server",
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
        }

        // Convert binary data to Blob
        let blob;

        if (binaryData instanceof Blob) {
          blob = binaryData;
        } else if (typeof binaryData === "string") {
          // Handle base64 string
          const base64Data = binaryData.includes("base64")
            ? binaryData.split(",")[1] || binaryData
            : binaryData;

          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          blob = new Blob([byteArray], { type: "application/pdf" });
        } else {
          blob = new Blob([binaryData], { type: "application/pdf" });
        }

        // Create filename
        const fileName = `${row.original.Category}_${row.original.SlNo}_RCA.pdf`;

        // Force download in Chrome by using octet-stream
        const downloadBlob = new Blob([blob], {
          type: "application/octet-stream",
        });

        const url = URL.createObjectURL(downloadBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Clean up
        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);
      } catch (error) {
        modal.show({
          header: "ERROR",
          msg: error,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setIsDownloading(false);
      }
    }, [row.original, rcaStatus]);

    /**
     * Triggers file input click for upload
     */
    const handleUploadClick = useCallback(() => {
      if (!isUploading && fileInputRef.current) {
        fileInputRef.current.click();
      }
    }, [isUploading]);

    // Loading states
    if (isUploading) {
      return (
        <div
          style={{ display: "flex", justifyContent: "center", padding: "4px" }}
        >
          <CircularProgress size={20} color="primary" />
        </div>
      );
    }

    if (isDownloading) {
      return (
        <div
          style={{ display: "flex", justifyContent: "center", padding: "4px" }}
        >
          <CircularProgress size={20} color="success" />
        </div>
      );
    }

    return (
      <div style={{ display: "flex", justifyContent: "center" }}>
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          accept=".pdf,application/pdf"
          onChange={handleFileSelect}
          disabled={isUploading}
        />

        {/* Show download if RCAStatus is Y, otherwise show upload */}
        {rcaStatus === "Y" ? (
          <IconButton
            size="small"
            onClick={handleDownload}
            title="Download RCA PDF"
            disabled={isDownloading || tableDisabled}
            sx={{
              padding: "4px",
              color: "success.main",
              "&:hover": {
                backgroundColor: "rgba(76, 175, 80, 0.1)",
              },
            }}
          >
            <DownloadIcon size={18} />
          </IconButton>
        ) : (
          <IconButton
            size="small"
            onClick={handleUploadClick}
            title="Upload RCA PDF"
            disabled={isUploading || tableDisabled}
            sx={{
              padding: "4px",
              color: "error.main",
              "&:hover": {
                backgroundColor: "rgba(244, 67, 54, 0.1)",
              },
            }}
          >
            <Upload size={18} />
          </IconButton>
        )}
      </div>
    );
  }
);

AttachmentsCell.displayName = "AttachmentsCell";

export default AttachmentsCell;
