import { yupResolver } from "@hookform/resolvers/yup";
import {
  Button,
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import axios from "axios";
import { EditIcon, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useFormContext,
} from "react-hook-form";
import { useSelector } from "react-redux";
import * as yup from "yup";

import { getMaterialDetails, reworkSmfValidation } from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import MultiSelectMui from "../../common/MultiSelectMui";
const MenuProps = {
  PaperProps: { style: { maxHeight: 200 } },
};

const replacementValidationSchema = yup.object({
  partType: yup.string().required("Required"),
  partDescription: yup.string().required("Required"),
  partNo: yup.string().required("Required"),
  // materialId: yup.string().nullable(), //
  cirRefNo: yup.array(),
  OBS: yup.string().required("Required"),
  smfIgRefNo: yup.string().nullable(),
  qty: yup
    .number()
    .nullable()
    .transform((value, original) => (original === "" ? null : value))
    .min(1, "Qty must be at least 1"),
});

const Replacement = ({
  stepperOptions,
  operationType,
  reworkOperationStatus,
  activeStep,
  maxQtyRefData,
  setMaxQtyRefData,
  updatedDataCallBack,
}) => {
  /* ---------------- PARENT FORM ---------------- */
  const {
    productionSubType: { UnitName: ProductionUnitName },
  } = useSelector((state) => state.productionDetails.productionDetails);
  const {
    control,
    watch: parentWatch,
    setValue: setParentValue,
    setError: setParentError,
    clearErrors: clearParentErrors,
    resetField: resetParentField,
    errors: mainErrors,
    trigger,
    // formState: { errors: mainErrors },
  } = useFormContext();

  /* ---------------- LOCAL FORM ---------------- */

  const {
    control: localControl,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors: localErrors },
  } = useForm({
    resolver: yupResolver(replacementValidationSchema),
    defaultValues: {
      partType: ProductionUnitName,
      partDescription: "",
      partNo: " ",
      materialId: "",
      cirRefNo: [],
      OBS: "",
      smfIgRefNo: "",
      qty: null,
    },
  });

  const productionDetails = useSelector(
    (state) => state.productionDetails.productionDetails
  );
  const [editingRow, setEditingRow] = useState(null);
  const prodId = productionDetails.activeProcessDetails;
  const sbuId = useSelector((state) => state.login.login.sbuId);
  const processId = useSelector((state) => state.productionDetails.processId);
  const stateCode = useSelector((state) => state.login.login.stateCode);
  const modelName = useSelector(
    (state) => state.login.login.modelName?.ModelName
  );

  const [partOptions, setPartOptions] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  /* ---------------------------------------------------------------
     Fetch material list
  --------------------------------------------------------------- */

  useEffect(() => {
    const fetchMaterials = async () => {
      const payload = {
        prodId,
        sbuId,
        currentProcessName: stepperOptions.STEPS[activeStep],
        pcbSide: operationType.includes("TOP") ? "T" : "B",
        stateCode,
        modelName,
      };

      const resp = await axios.post(getMaterialDetails, payload);

      if (resp.data.Status === "OK") {
        setPartOptions(resp.data.data);
      }
    };

    fetchMaterials();
  }, [prodId, sbuId, activeStep, operationType]);

  /* 
     Dropdown value = "BELPartNumber|prodId"
   */

  const selectedValue = watch("partDescription");

  const [selectedPartNo, selectedProdId] = selectedValue?.split("|") || [];

  /* 
     Find exact material using BELPartNumber + prodId
   */

  useEffect(() => {
    if (!selectedPartNo || !selectedProdId) return;

    const material = partOptions.find(
      (p) =>
        p.BELPartNumber === selectedPartNo &&
        String(p.prodId) === String(selectedProdId)
    );

    if (!material) return;

    setSelectedMaterial(material);

    reset({
      partDescription: selectedValue,
      partNo: material.BELPartNumber,
      materialId: material.prodId,
      cirRefNo: [],
      OBS: "",
    });
  }, [selectedValue, partOptions]);

  /* ---------------------------------------------------------------
     Field Array (parent form)
  --------------------------------------------------------------- */

  const { fields, append, remove, update, insert } = useFieldArray({
    control,
    name: "replacementItems",
  });

  /* ---------------------------------------------------------------
     Used Circuits (BELPartNumber + prodId)
  --------------------------------------------------------------- */

  const allCircuits = selectedMaterial?.CircuitRef
    ? selectedMaterial.CircuitRef.split(",").filter(Boolean)
    : [];
  const hasCircuitRefs = allCircuits.length > 0;

  const usedCircuits = useMemo(() => {
    if (!selectedMaterial) return [];

    return fields
      .filter(
        (row) =>
          row.belPartNo === selectedMaterial.BELPartNumber &&
          row.materialId === selectedMaterial.prodId
      )
      .flatMap((row) => row.cirRefNo || []);
  }, [fields, selectedMaterial]);
  const allCircuitsConsumed =
    hasCircuitRefs && usedCircuits.length >= allCircuits.length;

  const onAdd = (data) => {
    if (hasCircuitRefs && data.cirRefNo.length <= 0) {
      modal.show({
        header: "User Error",
        msg: "Please choose atleast one circuit ref",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      return;
    }
    if (allCircuitsConsumed) {
      modal.show({
        header: "User Error",
        msg: "No Circuits available for selected Part Number",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      return;
    }
    append({
      partDescription: selectedMaterial.Description,
      belPartNo: data.partNo,
      materialId: data.materialId,
      cirRefNo: data.cirRefNo,
      OBS: data.OBS,
      smfIgRefNo: "",
      qty: null,
    });

    reset({
      partDescription: "",
      partNo: "",
      materialId: "",
      cirRefNo: [],
      OBS: "",
    });

    setSelectedMaterial(null);
  };
  const getUsedQtyMap = () => {
    const map = {};

    parentWatch("replacementItems")?.forEach((row) => {
      if (!row.partDescription || !row.smfIgRefNo || !row.qty) return;

      if (!map[row.partDescription]) map[row.partDescription] = {};

      if (!map[row.partDescription][row.smfIgRefNo])
        map[row.partDescription][row.smfIgRefNo] = 0;

      map[row.partDescription][row.smfIgRefNo] += Number(row.qty);
    });

    return map;
  };

  //Get used qty for current row
  const getUsedQty = (partDesc, smf) => {
    const map = getUsedQtyMap();
    return map?.[partDesc]?.[smf] || 0;
  };

  //Get total used qty for same description across all SMF refs
  const getTotalUsedQty = (partDesc) => {
    const map = getUsedQtyMap();
    return Object.values(map?.[partDesc] || {}).reduce((a, b) => a + b, 0);
  };

  const totalQtyByDescription = (partDesc, smf) => {
    if (!smf) return getTotalUsedQty(partDesc);

    return getUsedQty(partDesc, smf);
  };

  // SMF Ref Validation
  const validateSmfrefNo = async (index, value, partDesc) => {
    const isvalid = await trigger(`replacementItems[${index}].smfIgRefNo`);
    if (!isvalid) {
      resetParentField(`replacementItems[${index}].qty`);
      resetParentField(`replacementItems[${index}].passQty`);
      resetParentField(`replacementItems[${index}].failQty`);
      setMaxQtyRefData((prev) => {
        const copy = { ...prev };
        delete copy[index];
        return copy;
      });
      return;
    }
    if (!value) {
      resetParentField(`replacementItems[${index}].qty`);
      resetParentField(`replacementItems[${index}].passQty`);
      resetParentField(`replacementItems[${index}].failQty`);
      clearParentErrors(`replacementItems[${index}].smfIgRefNo`);
      setMaxQtyRefData((prev) => {
        const copy = { ...prev };
        delete copy[index];
        return copy;
      });
      return;
    }

    const handleQtyChange = (partDesc, qty) => {
      const alreadyUsedQtyRaw = totalQtyByDescription(partDesc, value);
      return alreadyUsedQtyRaw ? qty - Math.max(alreadyUsedQtyRaw, 0) : qty;
    };

    const row = parentWatch(`replacementItems[${index}]`);

    const currentOperation = stepperOptions.STEPS[activeStep];
    const { MainProcess: processCode } = stepperOptions[currentOperation];

    const payload = {
      smfigRefNo: value,
      processCode,
      prodId,
      processId,
      sbuId,
      belPartNo: row.belPartNo,
      pcbSide: row.pcbSide,
      materialId: row.materialId || null,
    };

    // if(row?.materialId) {
    //   payload.materialId = row.materialId,
    // };

    // const payload = row?.materialId
    //   ? `smfigRefNo=${value}&processCode=${processCode}&prodId=${prodId}&processId=${processId}&sbuId=${sbuId}&belPartNo=${row.belPartNo}&pcbSide=${row.pcbSide}&materialId=${row.materialId}`
    //   : `smfigRefNo=${value}&processCode=${processCode}&prodId=${prodId}&processId=${processId}&sbuId=${sbuId}&belPartNo=${row.belPartNo}&pcbSide=${row.pcbSide}`;

    try {
      const resp = await axios.post(reworkSmfValidation, payload);

      if (resp.data.Status === "OK") {
        const { valid, ShowMessage, qty } = resp.data;
        if (!valid) {
          setParentError(`replacementItems[${index}].smfIgRefNo`, {
            type: "custom",
            message: ShowMessage.msg,
          });
          resetParentField(`replacementItems[${index}].qty`);
          setMaxQtyRefData((prev) => {
            const copy = { ...prev };
            delete copy[index];
            return copy;
          });
        } else {
          clearParentErrors(`replacementItems[${index}].smfIgRefNo`);
          // resetParentField(`replacementItems[${index}].qty`);
          // console.log("resp data-->", alreadyUsedQtyRaw);
          setMaxQtyRefData((prev) => ({
            ...prev,
            [index]: handleQtyChange(partDesc, qty),
          }));

          setParentError(`replacementItems[${index}].qty`, {
            type: "required",
            message: "Qty is required",
          });
        }
      }
    } catch (error) {
      const { msgHeader, msg, msgType } =
        error.response?.data?.ShowMessage || {};
      // setPopupMsg({
      //   message: {
      //     header: msgHeader || "Error",
      //     body: msg || "Validation failed",
      //     buttonCode: msgType || "E",
      //   },
      // });
      modal.show({
        header: msgHeader || "Error",
        msg: msg || "Validation failed",
        status: "error",
        footer: <GetButtons btnCode={msgType} />,
      });
      // setModalOpen(true);
      resetParentField(`replacementItems[${index}].smfIgRefNo`);
      resetParentField(`replacementItems[${index}].passQty`);
      resetParentField(`replacementItems[${index}].failQty`);
      resetParentField(`replacementItems[${index}].qty`);
    }
  };

  const handleSplit = (index) => {
    const row = parentWatch(`replacementItems[${index}]`);

    const qob = row.qtyOnBoard;
    const pcbSide = row.pcbSide;

    // if (!row.qty || row.qty <= qob) return;

    if (!row.qty) return;

    const remaining = row.qty - qob;

    //  Fix current row to QOB
    // update(index, { ...row, qty: qob });

    //  Insert new row BELOW
    insert(index + 1, {
      ID: row.ID,
      partDescription: row.partDescription,
      belPartNo: row.belPartNo,
      cirRefNo: row.cirRefNo,
      materialId: row.materialId,
      OBS: row.OBS,
      smfIgRefNo: "", // must re-enter
      qty: "",
      qtyOnBoard: qob,
      pcbSide: pcbSide,
      deleteEnable: true,
    });
  };
  const clearCurrentQty = (index) => {
    //const currentRow = parentWatch(`replacementItems[${index}]`);
    resetParentField(`replacementItems[${index}].qty`);
  };

  const handleEditRow = (index) => {
    setEditingRow(index);

    // setParentValue(`replacementItems[${index}].smfIgRefNo`, "");
    // setParentValue(`replacementItems[${index}].qty`, null);
    resetParentField(`replacementItems[${index}].smfIgRefNo`);
    resetParentField(`replacementItems[${index}].passQty`);
    resetParentField(`replacementItems[${index}].failQty`);
    resetParentField(`replacementItems[${index}].qty`);

    // Clear maxQty info for that row
    setMaxQtyRefData((prev) => {
      const copy = { ...prev };
      delete copy[index];
      return copy;
    });
  };

  /* --------------------------------------------------------------- */

  return (
    <Card className="p-4 space-y-4">
      {/* ---------------- ADD FORM ---------------- */}
      {reworkOperationStatus === null && (
        <form onSubmit={handleSubmit(onAdd)} className="flex gap-3">
          {/* Part Description */}
          <TextField
            disabled
            label="Part Type"
            {...register("partType")}
            size="small"
            sx={{ width: 150 }}
          />
          <Controller
            name="partDescription"
            control={localControl}
            render={({ field }) => (
              <FormControl
                size="small"
                sx={{ width: 350 }}
                // style={{ width: "200px" }}
              >
                <InputLabel>Part Description</InputLabel>
                <Select
                  {...field}
                  label="Part Description"
                  MenuProps={MenuProps}
                >
                  {partOptions.map((opt) => (
                    <MenuItem
                      key={`${opt.BELPartNumber}-${opt.prodId}`}
                      value={`${opt.BELPartNumber}|${opt.prodId}`}
                    >
                      {opt.Description}
                    </MenuItem>
                  ))}
                </Select>
                {localErrors?.partDescription && (
                  <p className="text-red-500 text-sm">
                    {localErrors?.partDescription?.message}
                  </p>
                )}
              </FormControl>
            )}
          />

          {/* Part No */}
          <TextField
            sx={{ width: 150 }}
            label="Part No"
            size="small"
            {...register("partNo")}
            disabled
            error={!!localErrors?.partNo}
            helperText={localErrors?.partNo?.message}
          />

          {/* Circuit Ref */}
          <MultiSelectMui
            options={
              selectedMaterial?.CircuitRef?.split(",").filter(Boolean) || []
            }
            name="cirRefNo"
            control={localControl}
            label="Circuit Ref"
            usedCircuits={usedCircuits}
          />

          {/* OBS */}
          <TextField
            sx={{ width: 400 }}
            label="Observation"
            size="small"
            {...register("OBS")}
            error={!!localErrors?.OBS}
            helperText={localErrors?.OBS?.message}
          />

          <Button type="submit" variant="contained">
            Add Row
          </Button>
        </form>
      )}

      {/* ---------------- TABLE ---------------- */}

      <TableContainer sx={{ maxHeight: 300 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Part Description</TableCell>
              <TableCell>Part No</TableCell>
              <TableCell>Circuit Ref</TableCell>
              <TableCell>Observation</TableCell>
              {reworkOperationStatus === "partial" && (
                <>
                  <TableCell>SMF Ref No</TableCell>
                  <TableCell>Action</TableCell>

                  <TableCell>Total Qty</TableCell>
                  <TableCell>Edit</TableCell>
                </>
              )}
              <TableCell>Delete</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {fields?.map((row, index) => {
              const watchedRow = parentWatch(`replacementItems.${index}`);
              // <TableCell>{row.partDescription}</TableCell>
              // <TableCell>{row.belPartNo}</TableCell>
              // <TableCell>{(row.cirRefNo || []).join(", ")}</TableCell>
              // <TableCell>{row.OBS}</TableCell>

              const qty = watchedRow?.qty;
              const materialId = watchedRow?.materialId;
              const smfIgRefNo = watchedRow?.smfIgRefNo;

              // const showPlus =
              //   reworkOperationStatus === "partial" &&
              //   qty > quantityOnBoard &&
              //   !!smfIgRefNo;

              //  console.log("LIVE qty:", qty); // ? updates instantly
              // const showPlus =
              //   reworkOperationStatus === "partial" &&
              //   row.qty > row.quantityOnBoard &&
              //   !!row.smfIgRefNo;

              // if (index === 2) {
              //   console.log(
              //     "showplus",
              //     row,
              //     qty,
              //     quantityOnBoard,
              //     qty > quantityOnBoard,
              //     !!smfIgRefNo
              //     // showPlus
              //   );
              // }
              // console.log(
              //   "showplus ",
              //   index,
              //   row.qty,
              //   row.quantityOnBoard,
              //   Number(row.qty) > Number(row.quantityOnBoard)
              // );

              // const maxQty = maxQtyRefData?.[index];
              // const row = parentWatch(`replacementItems.${index}`);
              const maxQtyFromApi = maxQtyRefData?.[index] || 0;
              const remainingQtyFor = maxQtyFromApi - qty;
              const showPlus =
                !!smfIgRefNo && !!qty && !!Number(remainingQtyFor);
              const usedQtyForDescription =
                totalQtyByDescription(row.partDescription) || 0;

              // if (maxQtyFromApi < 0) {
              //   modal.show({
              //     header: "User Error",
              //     msg: "Remaining Qty is 0 for selected Smf",
              //     status: "error",
              //     footer: <GetButtons btnCode={0} />,
              //   });
              //   return;
              // }

              // const remainingQty = Math.max(
              //   0,
              //   maxQtyFromApi - usedQtyForDescription + (row.qty || 0)
              // );
              const remainingQty =
                maxQtyFromApi - usedQtyForDescription + (row.qty || 0);

              let customError;
              if (remainingQty < 0) {
                customError = "this fieldl";
              } else {
                customError = "";
              }
              updatedDataCallBack(fields);

              // const showPlus =
              //   reworkOperationStatus === "partial" &&
              //   quantityOnBoard > maxQtyFromApi &&
              //   !!smfIgRefNo;
              return (
                <TableRow key={row.id}>
                  <TableCell>{row.partDescription}</TableCell>
                  <TableCell>{row.belPartNo}</TableCell>
                  <TableCell>{(row.cirRefNo || []).join(", ")}</TableCell>
                  <TableCell>{row.OBS}</TableCell>
                  {reworkOperationStatus === "partial" && (
                    <>
                      <TableCell>
                        <Controller
                          control={control}
                          name={`replacementItems[${index}].smfIgRefNo`}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              size="small"
                              value={field.value}
                              fullWidth
                              disabled={editingRow !== index}
                              placeholder="Enter SMF Ref"
                              onChange={(e) => {
                                field.onChange(e.target.value);
                                validateSmfrefNo(
                                  index,
                                  e.target.value,
                                  row.partDescription
                                );
                              }}
                              error={
                                !!mainErrors?.replacementItems?.[index]
                                  ?.smfIgRefNo
                              }
                              helperText={
                                mainErrors?.replacementItems?.[index]
                                  ?.smfIgRefNo?.message
                              }
                            />
                          )}
                        />
                      </TableCell>

                      <TableCell>
                        {
                          <Button
                            size="small"
                            color="primary"
                            onClick={() => {
                              handleSplit(index);
                              setEditingRow(null);
                            }}
                            disabled={!showPlus}
                            variant="contained"
                          >
                            <Plus />
                          </Button>
                        }
                      </TableCell>

                      <TableCell>
                        <Controller
                          control={control}
                          name={`replacementItems[${index}].qty`}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              size="small"
                              type="number"
                              onFocus={(e) => e.target.select()}
                              fullWidth
                              sx={{ width: "7rem" }}
                              InputLabelProps={{
                                shrink: true,
                              }}
                              // value={
                              //   parentWatch(
                              //     `replacementItems[${index}].qty`
                              //   ) || ""
                              // }
                              disabled={editingRow !== index || !maxQtyFromApi}
                              // disabled
                              // label={
                              //   remainingQty ? `Max: ${remainingQty}` : "Qty"
                              // }
                              // label={
                              //   editingRow === index
                              //     ? `Max: ${maxQtyFromApi}`
                              //     : null
                              // }
                              label={editingRow === index ? `Qty` : null}
                              // error={remainingQty < 0}
                              // helperText={remainingQty < 0 ? "Need" : ""}
                              error={
                                !!mainErrors?.replacementItems?.[index]?.qty
                              }
                              helperText={
                                mainErrors?.replacementItems?.[index]?.qty
                                  ?.message
                              }
                              // helperText={remainingQty < 0 ? "Need" : ""}
                              // disabled={!remainingQty}
                              onChange={(e) => {
                                const val = Math.floor(Number(e.target.value));

                                field.onChange(val);
                                if (val > maxQtyFromApi) {
                                  modal.show({
                                    header: "Error",
                                    msg: `Quantity is Exceeding The IgStore Qty ${maxQtyFromApi}`,
                                    status: "warning",
                                    footer: (
                                      <GetButtons
                                        btnCode={0}
                                        onSuccess={
                                          () => clearCurrentQty(index)
                                          // resetParentField(
                                          //   `replacementItems[${index}].qty`
                                          // )
                                        }
                                      />
                                    ),
                                  });
                                }
                                // resetParentField(
                                //   `replacementItems[${index}].passQty`
                                // );

                                // if (remainingQty < 0) {
                                //   setParentError(
                                //     `replacementItems[${index}].qty`,
                                //     {
                                //       type: "required",
                                //       message: `The available qty is lesser`,
                                //     }
                                //   );
                                // } else {
                                //   field.onChange(
                                //     val === "" ? null : Math.max(0, val)
                                //   );
                                // }
                                // field.onChange(
                                //   val === "" ? null : Math.max(0, val)
                                // );
                                // setParentError(
                                //   `replacementItems[${index}].qty`,
                                //   { type: "required", message: "none" }
                                // );

                                // if (remainingQty < 0) {
                                //   field.onChange(
                                //     val === "" ? null : Math.max(0, val)
                                //   );

                                //   setParentError(field, {
                                //     type: "required",
                                //     message: `The available qty is lesser`,
                                //   });
                                // } else {
                                //   field.onChange(
                                //     val === "" ? null : Math.max(0, val)
                                //   );
                                // }
                              }}
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="error"
                          onClick={() => {
                            handleEditRow(index);
                          }}
                          disabled={
                            reworkOperationStatus !== "partial" ||
                            editingRow === index
                          }
                        >
                          <EditIcon />
                        </Button>
                      </TableCell>
                    </>
                  )}
                  <TableCell>
                    <Button
                      onClick={() => remove(index)}
                      color="error"
                      disabled={
                        reworkOperationStatus === "partial" &&
                        (row?.deleteEnable ? !row?.deleteEnable : true)
                      }
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};

export default Replacement;
