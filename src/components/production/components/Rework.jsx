import React, { useEffect, useState } from "react";
import {
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Checkbox,
  Modal,
  Fade,
  Card,
  FormGroup,
  useMediaQuery,
} from "@mui/material";
import { Loader, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, Controller } from "react-hook-form";
import axios from "axios";
import { getReworkOptionsApi } from "../../../utils/url";
import clsx from "clsx";
import { useSelector } from "react-redux";

const Rework = ({
  reworkOperationStatus,
  selectedPage = false,
  prvFaultObj = [],
}) => {
  const isHd = useMediaQuery("(max-width:1337px)");
  const [reworkModal, setReworkModal] = useState({ status: false });

  const { control, watch, setValue, getValues } = useFormContext();

  const { fields: modalOptions, replace: replaceModalOptions } = useFieldArray({
    name: "modalOptions",
    control,
  });

  const {
    productionType: { UnitName: ProductionUnitName },
  } = useSelector((state) => state?.productionDetails?.productionDetails);

  const {
    fields: reworkItems,
    append: appendReworkItem,
    remove: removeReworkItem,
  } = useFieldArray({
    control,
    name: "reworkItems",
  });

  // Fetch fault options once
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const unit =
          ProductionUnitName !== "SENSOR"
            ? selectedPage
              ? "INSP"
              : ProductionUnitName.split("-")[1]
            : ProductionUnitName;
        const payload = {
          unitType: unit,
        };
        const resp = await axios.post(`${getReworkOptionsApi}`, payload);
        if (resp.data.Status === "OK") {
          const formatted = resp.data.data.map(
            ({ FaultDescription, FaultId }) => {
              const check = prvFaultObj.find((obj) => FaultId === obj?.FC);

              return {
                FC: FaultId,
                description: FaultDescription,
                checked: !!check,
                OBS: check ? check.observation : "",
                rectification: "",
              };
            }
          );
          replaceModalOptions(formatted);

          if (!reworkOperationStatus) {
            const preCheckedItems = formatted.filter((item) => item.checked);
            if (preCheckedItems.length > 0) {
              setValue("reworkItems", preCheckedItems);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching rework options", err);
      }
    };
    fetchOptions();
  }, [replaceModalOptions]);

  // Handle checkbox toggle in modal
  const handleCheckboxChange = (index) => (e) => {
    const isChecked = e.target.checked;
    setValue(`modalOptions.${index}.checked`, isChecked);

    const modalItem = getValues(`modalOptions.${index}`);
    const currentReworkItems = getValues("reworkItems");

    const alreadyExists = currentReworkItems.some(
      (item) => item.FC === modalItem.FC
    );

    if (isChecked && !alreadyExists) {
      appendReworkItem({
        FC: modalItem.FC,
        description: modalItem.description,
        OBS: "",
        rectification: "",
        // // Preserve ID if from API (for rectification)
        // ID: modalItem.ID || null,
      });
    } else if (!isChecked && alreadyExists) {
      const removeIndex = currentReworkItems.findIndex(
        (item) => item.FC === modalItem.FC
      );
      if (removeIndex !== -1) {
        removeReworkItem(removeIndex);
      }
    }
  };

  // Remove item from table and uncheck in modal
  const handleRemoveReworkItem = (index) => {
    const itemToRemove = getValues(`reworkItems.${index}`);
    const modalIndex = modalOptions.findIndex(
      (opt) => opt.FC === itemToRemove.FC
    );
    if (modalIndex !== -1) {
      setValue(`modalOptions.${modalIndex}.checked`, false);
    }
    removeReworkItem(index);
  };

  return (
    <div className="rounded-md border border-[#367f5780] bg-cyan-500 p-1">
      {/* Fault Selection Modal */}
      <Modal
        open={reworkModal.status}
        onClose={() => setReworkModal({ status: false })}
        className="flex justify-center items-center"
      >
        <Fade in={reworkModal.status}>
          <div className="max-h-[80vh] overflow-hidden">
            <Card
              className="flex flex-col shadow-xl p-6 pb-2 max-w-lg w-full"
              sx={{ backgroundColor: "wheat", borderRadius: "8px" }}
            >
              <p className="font-bold text-2xl mb-4 text-center">
                Faults Observed
              </p>
              <div className="max-h-[50vh] overflow-y-auto">
                {modalOptions.length === 0 ? (
                  <div className="flex justify-center items-center h-32">
                    <Loader className="animate-spin" size={50} />
                  </div>
                ) : (
                  <FormGroup>
                    {modalOptions.map((item, index) => (
                      <div key={item.FC} className="flex items-center py-1">
                        <Controller
                          control={control}
                          name={`modalOptions.${index}.checked`}
                          render={({ field }) => (
                            <Checkbox
                              {...field}
                              checked={!!field.value}
                              onChange={handleCheckboxChange(index)}
                              disabled={reworkOperationStatus === "partial"}
                            />
                          )}
                        />
                        <span className="text-sm">{item.description}</span>
                      </div>
                    ))}
                  </FormGroup>
                )}
              </div>
              <div className="flex justify-center mt-4">
                <Button
                  variant="contained"
                  onClick={() => setReworkModal({ status: false })}
                  sx={{ px: 4, py: 1.5 }}
                >
                  Close
                </Button>
              </div>
            </Card>
          </div>
        </Fade>
      </Modal>

      {/* Rework Table */}
      <Card className="border rounded-md mt-1">
        <div className="flex justify-between items-center p-3">
          <h2 className={clsx("font-bold", isHd ? "text-lg" : "text-xl")}>
            Rework
          </h2>
          {!reworkOperationStatus && (
            <Button
              variant="contained"
              size={isHd ? "small" : "medium"}
              onClick={() =>
                setReworkModal((prev) => ({ status: !prev.status }))
              }
              // disabled={
              //   !!reworkOperationStatus ||
              //   reworkItems.length >= modalOptions.length
              // }
            >
              Add Fault
            </Button>
          )}
        </div>

        <TableContainer
          sx={{
            maxHeight: "28vh",
            overflow: "auto",
            "&::-webkit-scrollbar": { display: "none" },
            "-ms-overflow-style": "none",
            "scrollbar-width": "none",
          }}
        >
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    backgroundColor: "#6f476f",
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                  }}
                >
                  Fault Code
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#6f476f",
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                  }}
                >
                  Description
                </TableCell>
                <TableCell
                  sx={{
                    backgroundColor: "#6f476f",
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                  }}
                >
                  Observation
                </TableCell>
                {reworkOperationStatus === "partial" && (
                  <TableCell
                    sx={{
                      backgroundColor: "#6f476f",
                      color: "white",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                    }}
                  >
                    Rectification
                  </TableCell>
                )}
                <TableCell
                  sx={{
                    backgroundColor: "#6f476f",
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                  }}
                >
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reworkItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={reworkOperationStatus === "partial" ? 5 : 4}
                    align="center"
                    sx={{ color: "gray" }}
                  >
                    No rework items added
                  </TableCell>
                </TableRow>
              ) : (
                reworkItems.map((item, index) => (
                  <TableRow key={item.id || `${item.FC}-${index}`}>
                    <TableCell sx={{ fontSize: "0.8rem" }}>{item.FC}</TableCell>
                    <TableCell sx={{ fontSize: "0.8rem" }}>
                      {item.description}
                    </TableCell>
                    <TableCell>
                      <Controller
                        control={control}
                        name={`reworkItems.${index}.OBS`}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            placeholder="Enter observation"
                            size="small"
                            fullWidth
                            disabled={!!reworkOperationStatus}
                            sx={{
                              "& .MuiInputBase-input": { fontSize: "0.8rem" },
                            }}
                          />
                        )}
                      />
                    </TableCell>
                    {reworkOperationStatus === "partial" && (
                      <TableCell>
                        <Controller
                          control={control}
                          name={`reworkItems.${index}.rectification`}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              placeholder="Enter rectification"
                              size="small"
                              fullWidth
                              sx={{
                                "& .MuiInputBase-input": { fontSize: "0.8rem" },
                              }}
                            />
                          )}
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <Button
                        sx={{
                          ":hover": {
                            backgroundColor: "transparent",
                            border: "1px solid red",
                            boxShadow: "0 0 5px 1px red",
                          },
                        }}
                        color="error"
                        size="small"
                        onClick={() => handleRemoveReworkItem(index)}
                        disabled={!!reworkOperationStatus}
                      >
                        <Trash2 />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </div>
  );
};

export default Rework;
