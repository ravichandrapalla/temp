import { yupResolver } from "@hookform/resolvers/yup";
import { Box, TextField, Button } from "@mui/material";
import { useForm } from "react-hook-form";
import { searchSerialNo } from "../../../Schema/finalSchema";
import { useEffect } from "react";

const SearchSerialForm = ({ onSearch }) => {
  const {
    register,
    handleSubmit,
    reset,
    trigger,
    watch,
    clearErrors,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(searchSerialNo),
    defaultValues: { serial: "" },
    mode: "onChange",
  });

  // const submit = ({ serial }) => {
  //   if (serial) onSearch(serial);
  // };
  useEffect(() => {
    if (!watch("serial")) {
      onSearch("");
      clearErrors("serial");
      return;
    }
    async function TriggerSearch() {
      const isValid = await trigger("serial");
      console.log("is it valid -->", isValid);
      if (isValid) {
        // handleSubmit(submit);
        onSearch(watch("serial"));
      } else {
        onSearch("");
      }
    }
    TriggerSearch();
  }, [watch("serial")]);

  return (
    <Box sx={{ display: "flex", columnGap: 2 }}>
      <div className="w-[40vh]">
        <TextField
          {...register("serial")}
          label="Enter Serial Number"
          fullWidth
          size="small"
          error={!!errors?.serial}
          helperText={errors?.serial?.message}
          onChange={(e) =>
            setValue("serial", e.target.value.toUpperCase().trim())
          }
          // onSelect={(e) => {
          //   e.target.select();
          // }}
        />
      </div>

      <div className="">
        {/* <Button
          variant="contained"
          onClick={handleSubmit(submit)}
          sx={{ marginRight: "1rem" }}
          disabled={!!errors?.serial}
        >
          Search
        </Button> */}
        <Button
          color="error"
          variant="contained"
          onClick={() => {
            reset();
            onSearch("");
          }}
        >
          Clear
        </Button>
      </div>
    </Box>
  );
};
export default SearchSerialForm;
