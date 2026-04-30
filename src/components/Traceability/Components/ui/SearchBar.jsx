import { useState } from "react";
import {
  TextField,
  InputAdornment,
  Paper,
  Select,
  MenuItem,
  Button,
  Box,
} from "@mui/material";
import { Search as SearchIcon, X as ClearIcon } from "lucide-react";

const SEARCH_FIELDS = [
  { id: "serial", label: "Serial Number" },
  { id: "qr", label: "QR Code" },
  { id: "operator", label: "Operator" },
  { id: "line", label: "Production Line" },
  { id: "station", label: "Station Name" },
];

export default function SearchBarWithFieldToggle({ onSearch, label }) {
  const [query, setQuery] = useState("");

  const executeSearch = () => {
    if (onSearch) onSearch(query);
  };

  const clearSearch = () => {
    setQuery("");
    // setSelectedField("serial");
    if (onSearch) onSearch({ query: "" });
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 1.2,
        display: "flex",
        alignItems: "center",
        gap: 1,
        width: "100%",
      }}
    >
      {/* FIELD DROPDOWN */}
      {/* <Select
        value={selectedField}
        onChange={(e) => setSelectedField(e.target.value)}
        size="small"
        sx={{ minWidth: 160, fontSize: 14, fontWeight: 500 }}
      >
        {SEARCH_FIELDS.map((field) => (
          <MenuItem key={field.id} value={field.id}>
            {field.label}
          </MenuItem>
        ))}
      </Select> */}

      {/* SEARCH INPUT */}
      <Box
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div className="w-[25%] flex  overflow-hidden">
          <label className="text-xs sm:text-sm lg:text-[1rem]  flex-shrink">
            {label}
          </label>
        </div>
        <div className="w-[75%] overflow-hidden">
          <TextField
            variant="outlined"
            placeholder="Search..."
            fullWidth
            size="small"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon size={18} />
                </InputAdornment>
              ),
            }}
          />
        </div>
      </Box>

      {/* SEARCH BUTTON */}
      <Button
        variant="contained"
        color="primary"
        onClick={executeSearch}
        sx={{ height: 38 }}
      >
        Search
      </Button>

      {/* CLEAR BUTTON */}
      <Button
        variant="outlined"
        color="error"
        onClick={clearSearch}
        sx={{ height: 38 }}
        startIcon={<ClearIcon size={16} />}
      >
        Clear
      </Button>
    </Paper>
  );
}
