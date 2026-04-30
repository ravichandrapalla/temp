import { FormProvider } from "react-hook-form";
import FormTextField from "../../../../MuiComponents/FormTextField";
import FormSelect from "../../../../MuiComponents/FormSelect";
import FormLayout from "../../../../MuiComponents/FormLayout";

const FormSection = ({ formMethods, derivedValues, unitType, sbu }) => {
  const { unitoption, sbuOptions, lots } = derivedValues;

  return (
    <FormProvider {...formMethods}>
      <FormLayout cols={7} rows={1} gap={2}>
        <FormTextField name="model" label="Model" disabled />
        <FormTextField name="prodYear" label="Prod Year" disabled />
        <FormSelect
          name="unitType"
          label=" Select Unit Type"
          options={unitoption}
        />
        <FormSelect
          name="sbu"
          label=" Select SBU"
          options={sbuOptions}
          disabled={!unitType}
        />
        <FormSelect
          name="lot"
          label=" Select Lot"
          options={lots}
          disabled={!sbu}
        />
        <FormTextField name="startPcbNo" label="Start From" disabled />
        <FormTextField name="endPcbNo" label="End From" disabled />
      </FormLayout>
    </FormProvider>
  );
};

export default FormSection;
