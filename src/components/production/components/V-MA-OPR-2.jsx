import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button, Card } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import FormLayout from "../../MuiComponents/FormLayout";
import FormTextField from "../../MuiComponents/FormTextField";
import MuiCustomSuccessModal from "../../common/MuiCustomSuccessModal";
import axios from "axios";
import {
  getOperationDetails,
  isValidUadmNumber,
  postOperationTwo,
  validPcbNumber,
} from "../../../utils/url";
import GetButtons from "../../common/ModalButtons";
import { operationType, pcbNo, pcbType } from "../../Schema/baseSchemas";

const formSchema = yup.object({
  pcbNo: pcbNo,
  operationType: operationType,
  pcbType: pcbType,
  uadmNo: yup.string().when("$pcbType", {
    is: true,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Type Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  interfaceNo: yup.string().when("$pcbType", {
    is: true,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Type Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  pmNo: yup.string().when("$pcbType", {
    is: true,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Type Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
  dcNo: yup.string().when("$pcbType", {
    is: false,
    then: (s) =>
      s
        .required("This field is required")
        .matches(
          /^([A-Z]{5}[0-9]{5})$/,
          "Invalid format, Must start with 5 letters and end with 5 numbers",
        )
        .test("first-char", "Invalid Unit Type Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const firstChar = value[0];
          const unitCode = options.context?.ProductionUnitName.split("-")[1][0];
          return firstChar === unitCode;
        })
        .test("second-and-third-chars", "Invalid State Code", function (value) {
          if (!value) return false;
          const { options } = this;
          const secondAndThirdChars = value.substring(1, 3);
          return secondAndThirdChars === options.context?.stateCode;
        })
        .test("fourth-and-fifth-chars", "Invalid PCB No Series", (value) => {
          if (!value) return false;
          const fourthAndFifthChars = value.substring(3, 5);
          return /^[A-Z]+$/.test(fourthAndFifthChars);
        }),
    otherwise: (s) => s.notRequired(),
  }),
});

const VMAOPR2 = ({ stepperOptions, activeStep }) => {
  // STEPS
  const currentOpr = stepperOptions.STEPS[activeStep];
  const currentOperation = stepperOptions[currentOpr]?.Process;
  const prvOperation = stepperOptions[currentOpr]?.PrevProcess;
  const nextOperation = stepperOptions[currentOpr].NextProcess;

  // REDUX DECLERATION
  const { sbuId, StaffNo, prodYear, stateCode } = useSelector(
    (state) => state?.login?.login,
  );
  const { activeProcessCode, processId } = useSelector(
    (state) => state.productionDetails,
  );
  const {
    productionType: { UnitName: ProductionUnitName },
    productionSubType: { UnitName: ProductionSubUnitName },
    activeProcessDetails: prodId,
  } = useSelector((state) => state.productionDetails.productionDetails);

  // STATE VARIABLES
  const trackingRef = useRef();
  const lastScannedRef = useRef(null);
  const [operationId, setOperationId] = useState(null);

  // MODEL
  const [successMessage, setSuccessMessage] = useState({});

  //--------- USE FORM
  const formMethods = useForm({
    defaultValues: {
      pcbNo: "",
      operationType: currentOperation,
      pcbType: ProductionSubUnitName,
      dcNo: "",
      uadmNo: "",
      interfaceNo: "",
      pmNo: "",
      operationStatus: "PASS",
    },
    resolver: yupResolver(formSchema),
    mode: "onChange",
    context: {
      ProductionUnitName: ProductionUnitName,
      stateCode: stateCode,
      pcbType: ProductionSubUnitName.includes("UNIT-VVPAT") ? true : false,
    },
  });

  const {
    handleSubmit,
    watch,
    trigger,
    resetField,
    reset,
    formState: { errors, isValid },
  } = formMethods;

  // FORM VARIABLE DECLERATION
  const { pcbNo, dcNo, pcbType, operationType, uadmNo, interfaceNo, pmNo } =
    watch();
  const isUnitLevel = ProductionSubUnitName === "UNIT-VVPAT";

  //--------------- API CALLS ----------------------

  // TO MAKE AUTO FOCUS
  useEffect(() => {
    trackingRef?.current?.focus();
  }, []);

  // API CALL TO GET CURRENT OPERATION ID
  useEffect(() => {
    if (!currentOperation) return;
    const getOperationId = async () => {
      try {
        const payload = { operationName: currentOperation };
        const respOperationDetails = await axios.post(
          getOperationDetails,
          payload,
        );
        const { id } = respOperationDetails.data.data[0];
        setOperationId(id);
      } catch (error) {
        const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={msgType} />,
        });
      }
    };
    getOperationId();
  }, [currentOperation]);

  // VALIDATE UNIT NO
  useEffect(() => {
    if (!pcbNo) return;
    const validatePcbNo = async () => {
      const isValid = await trigger("pcbNo");
      if (isValid) {
        const unit = ProductionUnitName.split("-")[1].charAt(0);
        const payload = {
          reqno: pcbNo,
          prodId: prodId,
          stateCode: stateCode,
          unitType: unit,
          sbuId: sbuId,
        };
        const resp = await axios.post(validPcbNumber, payload);

        if (!resp.data.valid) {
          modal.show({
            header: "Is Valid UNIT NO",
            msg: resp.data.message,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          resetField("pcbNo");
          if (isUnitLevel) {
            resetField("uadmNo");
          } else {
            resetField("dcNo");
          }
        }
      }
    };

    validatePcbNo();
  }, [pcbNo]);

  // API CALL WHEN UADM NO CHNAGE
  useEffect(() => {
    if (!uadmNo) {
      resetField("interfaceNo");
      return;
    }
    const validateUadmNo = async () => {
      const valid = await trigger("uadmNo");
      if (valid) {
        const payload = {
          uadmNumber: uadmNo,
          stateCode: stateCode,
          unitType: ProductionUnitName,
          sbuId,
          pcbType: "PCB-VVPAT-LOGIC",
          currentProcess: currentOperation,
          currentField: "UADM",
        };
        const { data } = await axios.post(isValidUadmNumber, payload);
        if (!data.valid) {
          modal.show({
            header: "Is Valid UADM NO",
            msg: data.message,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          resetField("uadmNo");
          resetField("interfaceNo");
        }
      }
    };
    validateUadmNo();
  }, [uadmNo]);

  // API CALL WHEN INTERFACE NO CHNAGE
  useEffect(() => {
    if (!interfaceNo) {
      resetField("pmNo");
      return;
    }

    const validateInterfaceNo = async () => {
      const valid = await trigger("interfaceNo");
      if (valid) {
        const payload = {
          uadmNumber: interfaceNo,
          stateCode: stateCode,
          unitType: ProductionUnitName,
          sbuId,
          pcbType: "PCB-VVPAT-INTERFACE",
          currentProcess: currentOperation,
          currentField: "NONUADM",
        };
        const { data } = await axios.post(isValidUadmNumber, payload);
        if (!data.valid) {
          modal.show({
            header: "Is Valid INTERFACE NO",
            msg: data.message,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          resetField("interfaceNo");
          resetField("pmNo");
        }
      }
    };
    validateInterfaceNo();
  }, [interfaceNo]);

  // API CALL WHEN PM NO CHNAGE
  useEffect(() => {
    if (!pmNo) return;

    const validatePmNo = async () => {
      const valid = await trigger("pmNo");
      if (valid) {
        const payload = {
          uadmNumber: pmNo,
          stateCode: stateCode,
          unitType: ProductionUnitName,
          sbuId,
          pcbType: "PM-VVPAT",
          currentProcess: currentOperation,
          currentField: "PM",
        };
        const { data } = await axios.post(isValidUadmNumber, payload);
        if (!data.valid) {
          modal.show({
            header: "Is Valid PM No",
            msg: data.message,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          resetField("pmNo");
        }
      }
    };
    validatePmNo();
  }, [pmNo]);

  // API CALL WHEN DC NO CHANGE
  useEffect(() => {
    if (!dcNo) return;

    const validateDcNo = async () => {
      const valid = await trigger("dcNo");
      if (valid) {
        const payload = {
          uadmNumber: dcNo,
          stateCode: stateCode,
          unitType: ProductionUnitName,
          sbuId,
          pcbType: "PCB-VVPAT-DC",
          currentProcess: currentOperation,
          currentField: "dcNo",
        };
        const { data } = await axios.post(isValidUadmNumber, payload);
        if (!data.valid) {
          modal.show({
            header: "Invalid DC NO",
            msg: data.message,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
          resetField("dcNo");
        }
      }
    };

    validateDcNo();
  }, [dcNo]);

  // FORM SUBMIT API CALL
  const onSubmit = async () => {
    const payload = {
      prodId,
      sbuId,
      processId,
      pcbType,
      processCode: activeProcessCode,
      operatorId: Number(StaffNo),
      operationId,
      operationStatus: "P",
      uniqueItemId: pcbNo,
      curProcessName: operationType,
      prevProcessName: prvOperation,
      nextProcessName: nextOperation,
      osd: isUnitLevel
        ? `UADM:${uadmNo} INTERFACE:${interfaceNo} PM:${pmNo} PY:${prodYear}`
        : `DC:${dcNo} PY:${prodYear}`,
      pcbSide: "T",
      config: {
        pcbType: ProductionSubUnitName,
        unitType: ProductionUnitName,
        stateCode: stateCode,
        unitPcbType: ProductionSubUnitName.includes("-")
          ? ProductionSubUnitName.split("-")[1].charAt(0)
          : ProductionSubUnitName.charAt(0),
      },
    };
    try {
      const { data } = await axios.post(postOperationTwo, payload);
      if (data.Status === "OK") {
        setSuccessMessage({ msg: "MA-OPR-2 Completed Successfully" });
        lastScannedRef.current = pcbNo;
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

  return (
    <Card
      variant="outlined"
      className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full"
      style={{
        marginTop: "4rem",
        padding: "35px",
        width: "100%",
        position: "relative",
        border: "1px solid #367f5780",
        borderRadius: "8px",
        overflow: "visible",
      }}
    >
      <div className="flex flex-col items-center justify-between w-full relative mb-6 ml-4">
        <div className="w-[200px] absolute left-0 ">
          <h2 variant="h6" className="text-xl self-start">
            {currentOpr}
          </h2>
        </div>
        <div className="text-center flex-1">
          <div>
            <h2 variant="h5" className="text-2xl font-bold go-left">
              FACILITY OPERATION LOG
            </h2>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormLayout cols={3} rows={2} gap={5} className="p-6">
          <FormProvider {...formMethods}>
            <FormTextField
              name="pcbNo"
              label="Enter Unit No"
              needCapital={true}
              ref={trackingRef}
            />

            <FormTextField
              name="operationType"
              label="Operation Type"
              disabled={true}
            />

            <FormTextField name="pcbType" label="Type" disabled={true} />

            {isUnitLevel && (
              <FormTextField
                name="uadmNo"
                label="Enter UADM No"
                disabled={!pcbNo || errors?.pcbNo}
              />
            )}

            {isUnitLevel && (
              <FormTextField
                name="interfaceNo"
                label="Enter INTERFACE No"
                disabled={!uadmNo || errors?.uadmNo}
              />
            )}

            {isUnitLevel && (
              <FormTextField
                name="pmNo"
                label="Enter PM No"
                disabled={!interfaceNo || errors?.interfaceNo}
              />
            )}

            {!isUnitLevel && (
              <FormTextField
                name="dcNo"
                label="Enter DC"
                disabled={!pcbNo || errors?.pcbNo}
              />
            )}

            <FormTextField
              name="operationStatus"
              label="Operation Status"
              disabled={true}
            />
          </FormProvider>
        </FormLayout>

        <div className="mt-5 flex justify-end">
          <p>
            Last Scanned :
            <span className="font-semibold"> {lastScannedRef.current}</span>
          </p>
        </div>

        <div className="flex justify-center items-center mt-6">
          <Button
            variant="contained"
            type="button"
            onClick={() => onSubmit()}
            disabled={!isValid}
          >
            Submit
          </Button>
        </div>
      </form>
      {successMessage.msg && <MuiCustomSuccessModal message={successMessage} />}
    </Card>
  );
};

export default VMAOPR2;
