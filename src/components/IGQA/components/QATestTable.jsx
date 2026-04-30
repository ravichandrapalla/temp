// ExampleUsage.jsx
import React from "react";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button, Box } from "@mui/material";
import AdvancedFormTable from "./components/table/AdvancedFormTable";

const schema = yup.object({
  items: yup.array().of(
    yup.object({
      partNo: yup.string().required("Part No is required"),
      description: yup.string().required("Description is required"),
      qty: yup
        .number()
        .typeError("Qty must be number")
        .min(0, "Qty >= 0")
        .required("Qty is required"),
      remark: yup.string().nullable(),
    })
  ),
});

const columnsConfig = [
  {
    id: "partNo",
    header: "Part No",
    accessorKey: "partNo",
    editable: false,
    minWidth: 140,
  },
  {
    id: "description",
    header: "Description",
    accessorKey: "description",
    editable: false,
    minWidth: 220,
  },
  {
    id: "qty",
    header: "Qty",
    accessorKey: "qty",
    editable: true,
    cellType: "text",
    type: "number",
    minWidth: 80,
  },
  {
    id: "remark",
    header: "Remark",
    accessorKey: "remark",
    editable: true,
    cellType: "text",
    minWidth: 160,
  },
];

const ExampleUsage = () => {
  const methods = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      items: [
        {
          partNo: "400512985935",
          description: "RES FXD MF CH 62K ±1% 0.063W",
          qty: 0,
          remark: "",
        },
        {
          partNo: "404314850495",
          description: "CAP CERG 22KpF ±10% 100V",
          qty: 0,
          remark: "",
        },
      ],
    },
    mode: "onChange",
  });

  const onSubmit = (data) => {
    console.log("FORM SUBMIT => ", data);
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <AdvancedFormTable
          name="items"
          columnsConfig={columnsConfig}
          tableHeight="24rem"
          enablePagination
          enableSearch
          enableColumnFilter
          enablePdfDownload
          enableExcelDownload
          highlightErrors
        />

        <Box sx={{ mt: 2, textAlign: "right" }}>
          <Button
            type="submit"
            variant="contained"
            disabled={!methods.formState.isValid}
          >
            Submit
          </Button>
        </Box>
      </form>
    </FormProvider>
  );
};

export default ExampleUsage;
