import React, { useEffect, useRef, useState } from "react";
import { Button, Card } from "@mui/material";
import { IG_STORE_CREATE_SMF_SCHEMA } from "../../Schema/finalSchema";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import AppModal from "../../common/AppModal";
import { useSelector } from "react-redux";
import FormSelect from "../../MuiComponents/FormSelect";
import axios from "axios";
import FormSelectSearchable from "../../MuiComponents/FormSelectSearchable";
import {
  createSmfReference,
  getPartDescriptionByPartNo,
  getPartNumbersByStockType,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import GenerateSmfigWithQr from "../../common/renderers/GenerateSmfigWithQr";
import { Activity } from "react";

const partTypeOptions = [
  // { label: "2022 (Old Stock)", value: "2022" },
  { label: "2025 (New Stock)", value: "2025" },
];

const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: 350,
    },
  },
};

const CreateIGStore = () => {
  const trackingRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState({});
  const [partNumberData, setPartNumberData] = useState([]);
  const [showQr, setShowQr] = useState(false);
  const userStaffNo = useSelector((state) => state?.login?.StaffNo);
  const lastScannedRef = useRef(null);
  const [smfigRefObjects, setSmfigRefObjects] = useState([]);
  const { sbuId } = useSelector((state) => state.login?.login);

  const formMethods = useForm({
    resolver: yupResolver(IG_STORE_CREATE_SMF_SCHEMA),
    defaultValues: {
      partType: "2025",
      partNo: "",
      dateCode: "NA",
      partDescription: "NA",
      qty: "",
      batchCode: "",
      packageCount: "",
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    formState: { isValid },
    watch,
    reset,
    resetField,
    setValue,
    trigger,
  } = formMethods;
  const { partType, partNo, partDescription, batchCode, dateCode } = watch();

  const isValidPackageSplitting = ({
    qty: totalMasterQuantity,
    packageCount: targetPackageCount,
  }) => {
    return Number.isInteger(totalMasterQuantity / targetPackageCount);
  };

  const onSubmit = async (data) => {
    const { packageCount, qty } = data;

    if (!isValidPackageSplitting({ qty, packageCount })) {
      modal.show({
        header: "Error",
        msg: "Invalid Quantity",
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      return;
    }

    const payload = {
      belPartNo: partNo,
      partDesc: partDescription,
      batchNo: batchCode,
      dateCode: dateCode,
      crtdUser: userStaffNo,
      qty: qty,
      packageQty: Number(packageCount),
      sbuId: sbuId,
      model: "NA",
      stockType: partType,
    };
    try {
      const resp = await axios.post(`${createSmfReference}`, payload);
      if (resp.data.Status == "OK") {
        const generatedSmfigObjs = resp?.data?.data;

        if (!generatedSmfigObjs?.length) {
          modal.show({
            header: "Success With Error",
            msg: "Generated Packages are not Received From Backend",
            status: "failure",
            footer: <GetButtons btnCode={0} />,
          });
          return;
        } else {
          setSuccessMessage({ msg: "SmfIgRef Packages Created Successfully" });
          lastScannedRef.current =
            resp?.data?.data[resp?.data?.data.length - 1].smfRefNo;
        }
        setSmfigRefObjects(generatedSmfigObjs);
        setShowQr(true);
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
      reset();
    }
  };
  const formatFormSelectData = (rawData = []) => {
    // console.log("raw data -->", rawData);
    const transformedData = rawData.map((obj) => ({
      value: obj.BELPartNo,
      label: obj.BELPartNo,
    }));

    return transformedData;
  };
  const getuniqueTime = () => {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    const timeString = `${hours}${minutes}${seconds}`;
    return timeString;
  };
  const getYear = () => {
    const now = new Date();

    const year = now.getFullYear();
    return year;
  };
  const formattedDate = () => {
    const date = new Date();
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = date.getFullYear();

    return `${day}${month}${year}`; // No colons here
  };
  useEffect(() => {
    if (!partNo || !partType) {
      resetField("dateCode");
      resetField("partDescription");
      resetField("batchCode");
      resetField("qty");
      resetField("packageCount");
      return;
    } else {
      resetField("qty");
      resetField("packageCount");
    }

    async function getPartDescriptionForPartNo() {
      const paylaod = {
        stockType: partType,
        partNo: partNo,
      };
      const resp = await axios.post(`${getPartDescriptionByPartNo}`, paylaod);
      if (resp.data.Status == "OK") {
        const correspondingPartDescription = resp?.data?.data?.[0]?.Description;
        if (correspondingPartDescription) {
          setValue(
            "partDescription",
            resp?.data?.data?.[0]?.Description || "NA"
          );
          setValue("dateCode", getuniqueTime());
          if (partType === "2025") {
            setValue("batchCode", formattedDate());
          } else {
            setValue("batchCode", getYear());
          }

          await trigger("batchCode");
          await trigger("dateCode");
        }
      }
    }
    getPartDescriptionForPartNo();
  }, [partNo]);

  useEffect(() => {
    if (!partType) return;
    // reset();
    resetField("batchCode");
    resetField("dateCode");
    resetField("partDescription");
    resetField("partNo");

    async function getSelectedPartDetails() {
      const payload = {
        stockType: partType,
      };
      try {
        const resp = await axios.post(`${getPartNumbersByStockType}`, payload);
        if (resp.data.Status == "OK") {
          // setValue("partNo", formatFormSelectData(resp?.data?.data));
          const arrayData = resp?.data?.data;
          if (!arrayData || arrayData?.length < 1) {
            modal.show({
              header: "Data Not Found",
              msg: "No data found for selected Part Type",
              status: "success",
              footer: <GetButtons btnCode={0} />,
            });
            return;
          }
          setPartNumberData(formatFormSelectData(arrayData));
        }
      } catch (error) {
        modal.show({
          header: "Api Crashed",
          msg: error,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      }
    }
    getSelectedPartDetails();
  }, [partType]);

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780]"
      style={{
        marginTop: "4rem",
        padding: "35px",
        width: "80%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
        height: "70%",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-10 ml-4">
        <div className="text-center flex-1">
          <div>
            <h2 variant="h6" className="text-2xl font-bold go-left">
              Create SMF Reference Number
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        <FormLayout cols={3} rows={3} gap={3}>
          <FormProvider {...formMethods}>
            <FormSelect
              name="partType"
              label="Select Part Type"
              options={partTypeOptions}
            />

            <FormSelectSearchable
              MenuProps={MenuProps}
              name="partNo"
              label="Enter Part Number"
              options={partNumberData}
              // itemProps={{ gridColumn: "span 2" }}
            />

            <FormTextField
              name="dateCode"
              label="Enter Date Code"
              ref={trackingRef}
              needCapital={true}
            />

            <FormTextField
              name="partDescription"
              label="Part Description"
              disabled
            />
            <FormTextField name="qty" type="number" label="Enter Quantity" />
            <FormTextField name="batchCode" label="Enter Batch Code" />
            <FormTextField
              name="packageCount"
              label="No of Packages"
              type="number"
              itemProps={{ gridColumn: "2 / 3", gridRow: "3 / 4" }}
            />
          </FormProvider>
        </FormLayout>

        <div className="mt-4 flex justify-end">
          <p>
            SMFID Ref No Created :
            <span className="font-semibold"> {lastScannedRef?.current}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6">
          <Button variant="contained" type="submit" disabled={!isValid}>
            Submit
          </Button>
        </div>
      </form>
      {smfigRefObjects?.map((obj, index) => {
        if (index === smfigRefObjects?.length) {
          setShowQr(false);
          return;
        }
        return (
          <GenerateSmfigWithQr
            key={obj.smfRefNo}
            showQr={showQr}
            data={obj}
            closeQrModal={() => setShowQr(false)}
          />
        );
      })}

      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
    </Card>
  );
};

export default CreateIGStore;
