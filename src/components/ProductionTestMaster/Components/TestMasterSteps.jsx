import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import ProductionTestMaster from "../ProductionTestMaster";
import ProdTestMasterVsProdId from "../ProdTestMasterVsProdId";
import TestWiseSamplingMaster from "../TestWiseSamplingMaster";

const TestMasterSteps = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const goToStep = (step) => {
    setCurrentStep(step);
  };

  const screenNames = useMemo(() => {
    return [
      "Production Test Master",
      "ProductionTestMaster Vs ProdId",
      "Testwise Sampling Master",
      // "Test Description",
    ];
  }, []);

  const renderScreen = () => {
    switch (currentStep) {
      case 0:
        return <ProductionTestMaster />;
      case 1:
        return <ProdTestMasterVsProdId />;
      case 2:
        return <TestWiseSamplingMaster />;
      // case 3:
      //   return <TestWiseSamplingMaster />;
      default:
        return <ProductionTestMaster />;
    }
  };

  // Centralized color configuration
  const colors = useMemo(
    () => ({
      active: {
        bg: "bg-[#75ac8e]",
        text: "text-white",
        ring: "ring-[#c6e2d3]",
        label: "text-black",
        progress: "bg-[#75ac8e]",
        gradient: "from-red-500 to-blue-600",
      },
      inactive: {
        bg: "bg-white",
        border: "border-gray-300",
        text: "text-gray-400",
        label: "text-gray-400",
        hover: "group-hover:border-[#75ac8e]",
        labelHover: "group-hover:text-gray-600",
      },
      completed: {
        bg: "bg-[#75ac8e]",
        text: "text-white",
        label: "text-gray-700",
      },
    }),
    [],
  );

  return (
    <>
      {/* Modern Step Indicators */}
      <div className="relative mb-6">
        {/* Progress Bar Background */}
        <div className="absolute top-8 left-0 right-0 h-0.5 bg-gray-200">
          <div
            className={`h-full ${colors.active.progress} transition-all duration-500 ease-out`}
            style={{
              width: `${(currentStep / (screenNames.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* Steps */}
        <div className="relative flex justify-between">
          {screenNames.map((step, index) => (
            <button
              key={index}
              onClick={() => goToStep(index)}
              className="flex flex-col items-center group focus:outline-none hover:cursor-pointer bg-transparent hover:bg-transparent"
            >
              {/* Step Circle */}
              <div
                className={`
                    relative z-10 w-10 h-10 rounded-full 
                    flex items-center justify-center
                    transition-all duration-300 
                    ${
                      currentStep > index
                        ? `${colors.completed.bg} ${colors.completed.text}`
                        : currentStep === index
                          ? `${colors.active.bg} ring-4 ${colors.active.ring} ${colors.active.text}`
                          : `${colors.inactive.bg} border-2 ${colors.inactive.border} ${colors.inactive.text} ${colors.inactive.hover}`
                    }
                  `}
              >
                {currentStep > index ? (
                  <Check size={18} />
                ) : (
                  <span className="text-sm font-semibold">{index + 1}</span>
                )}
              </div>

              {/* Step Label */}
              <div className="mt-3 text-center">
                <div
                  className={`
                      text-sm font-medium transition-colors duration-200
                      ${
                        currentStep === index
                          ? colors.active.label
                          : currentStep > index
                            ? colors.completed.label
                            : `${colors.inactive.label} ${colors.inactive.labelHover}`
                      }
                    `}
                >
                  {step}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Content Card */}
      <div className="shadow-[0_0_5px_5px_#367f5780] border border-[#367f5780] w-full  rounded-2xl overflow-hidden">
        {/* Subtle header line */}
        {/* <div className={`h-1 bg-gradient-to-r ${colors.active.gradient}`} /> */}

        {/* Screen Content */}
        <div>{renderScreen()}</div>
      </div>
    </>
  );
};

export default TestMasterSteps;
