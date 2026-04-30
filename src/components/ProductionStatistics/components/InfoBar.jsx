import { Tooltip } from "@mui/material";
import { RefreshCcw, Download, FileSpreadsheet } from "lucide-react";

const InfoBar = ({
  updatedTime,
  nextUpdateTime = "",
  onRefresh,
  showDownload = false,
  onDownload,
}) => {
  return (
    <div className="flex justify-end items-center mb-2">
      <div className="flex items-center divide-x divide-gray-200 bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
        {/* Last Update */}
        <div className="px-3 py-1.5 flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700 uppercase tracking-wider">
            Last Update :
          </span>
          <span className="text-sm font-semibold text-red-700">
            {updatedTime}
          </span>
        </div>

        {/* Next Update */}
        {nextUpdateTime && (
          <div className="px-3 py-1.5 flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 uppercase tracking-wider">
              Next Update :
            </span>
            <span className="text-sm font-semibold text-amber-700">
              {nextUpdateTime}
            </span>
          </div>
        )}

        {/* Download Icon - Only show if showDownload is true */}
        {showDownload && (
          <div className="px-2 py-1 flex items-center">
            <Tooltip title={"Download Excel"}>
              <button
                onClick={onDownload}
                className="p-1.5 bg-gray-100 hover:bg-green-100 rounded transition-colors group hover:cursor-pointer"
              >
                <FileSpreadsheet
                  size={16}
                  className="text-gray-600 group-hover:text-green-600 transition-colors"
                />
              </button>
            </Tooltip>
          </div>
        )}

        {/* Refresh Icon */}
        <div className="px-2 py-1 flex items-center">
          <Tooltip title="Refresh">
            <button
              onClick={onRefresh}
              className="p-1.5 rounded bg-gray-100 hover:cursor-pointer transition-colors group hover:bg-blue-100"
            >
              <RefreshCcw
                size={16}
                className="text-gray-600 transition-transform duration-500 group-hover:rotate-180"
              />
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
};

export default InfoBar;
