// pdfModalConfig.ts
export const PDF_MODAL_CONFIG = ({ isStqcUser }) => ({
  SMT: {
    upload: false,
    download: {
      modes: [
        {
          key: "DEFAULT",
          label: "Download PDF",
          fields: ["pcbNo"],
        },
      ],
    },
  },

  INSP: {
    upload: true,
    uploadFields: [
      {
        name: "testingFacility",
        type: "dropDown",
        dataKey: "facilityType",
        defaultSelected: true,
        disabled: true,
      },
      {
        name: "lotNo",
        type: "dropDown",
        dataKey: "lots",
        defaultSelected: false,
        disabled: false,
      },
    ],
    uploadConfig: {
      accept: "application/pdf",
      maxSizeMB: 10,
      title: "Upload/Download Lotwise EMI/EMC Reports (PDF)",
    },
    download: {
      modes: [
        {
          key: "LOT_WISE",
          label: "LOT WISE",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "lotTest",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "lotNo",
              type: "dropDown",
              dataKey: "lots",
              defaultSelected: false,
              disabled: false,
            },
            // {
            //   name: "carriedBy",
            //   type: "dropDown",
            //   dataKey: "carriedBy",
            //   defaultSelected: false,
            //   disabled: false,
            // },
          ],
        },
        {
          key: "PCB_WISE",
          label: "PCB/UNIT WISE",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "Tests",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
        {
          key: "HUNDRED_PERCENT",
          label: "100% TEST",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "lotTest",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
      ],
    },
  },
  PCBTS: {
    upload: true,
    uploadFields: [],
    uploadConfig: {
      accept: "application/pdf",
      maxSizeMB: 10,
      title: "Upload/Download Lotwise EMI/EMC Reports (PDF)",
    },
    download: {
      modes: [
        {
          key: "DEFAULT",
          label: "Download PDF",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "Test",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
      ],
    },
  },
  FT: {
    upload: true,
    uploadFields: [
      {
        name: "testingFacility",
        type: "dropDown",
        dataKey: "facilityType",
        defaultSelected: true,
        disabled: isStqcUser ? false : true,
      },
      {
        name: "lotNo",
        type: "dropDown",
        dataKey: "lots",
        defaultSelected: false,
        disabled: false,
      },
    ],
    uploadConfig: {
      accept: "application/pdf",
      maxSizeMB: 10,
      title: "Upload/Download Lotwise EMI/EMC Reports (PDF)",
    },
    download: {
      modes: [
        {
          key: "LOT_WISE",
          label: "LOT WISE",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "lotTest",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "lotNo",
              type: "dropDown",
              dataKey: "lots",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
        {
          key: "PCB_WISE",
          label: "PCB/UNIT WISE",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "Tests",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
        {
          key: "HUNDRED_PERCENT",
          label: "100% TEST",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "lotTest",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
      ],
    },
  },
  FQA: {
    upload: true,
    uploadFields: [
      {
        name: "testingFacility",
        type: "dropDown",
        dataKey: "facilityType",
        defaultSelected: true,
        disabled: isStqcUser ? false : true,
      },
      {
        name: "lotNo",
        type: "dropDown",
        dataKey: "lots",
        defaultSelected: false,
        disabled: false,
      },
    ],
    uploadConfig: {
      accept: "application/pdf",
      maxSizeMB: 10,
      title: "Upload/Download Lotwise EMI/EMC Reports (PDF)",
    },
    download: {
      modes: [
        {
          key: "LOT_WISE",
          label: "LOT WISE",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "lotTest",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "lotNo",
              type: "dropDown",
              dataKey: "lots",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
        {
          key: "PCB_WISE",
          label: "PCB/UNIT WISE",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "Tests",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
        {
          key: "HUNDRED_PERCENT",
          label: "100% TEST",
          fields: [
            {
              name: "testingFacility",
              type: "dropDown",
              dataKey: "facilityType",
              defaultSelected: true,
              disabled: isStqcUser ? false : true,
            },
            {
              name: "lotTest",
              type: "dropDown",
              dataKey: "lotTests",
              defaultSelected: false,
              disabled: false,
            },
            {
              name: "pcbNo",
              type: "textInput",
              dataKey: "pcbNo",
              defaultSelected: false,
              disabled: false,
            },
          ],
        },
      ],
    },
  },
});
