// Sidebar.jsx
import { useEffect, useState } from "react";
import {
  Home,
  Circle,
  Wrench,
  CheckSquare,
  History,
  ClipboardList,
  Box,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  addSelectedMenu,
  clearSelectedMenu,
} from "../../../../redux/reducers/Traceability_Reducer";
import clsx from "clsx";

const mockMenu = [
  {
    id: 1,
    title: "Search by Serial Number",
    icon: <Home size={18} />,
    submenus: [
      { id: 11, title: "Unit Serial Number", icon: <Circle size={10} /> },
      { id: 12, title: "PCB Serial Number", icon: <Circle size={10} /> },
    ],
  },

  {
    id: 2,
    title: "Reassociation",
    icon: <Wrench size={18} />,
    submenus: [],
  },
  {
    id: 3,
    title: "Lot Apporval Status",
    icon: <CheckSquare size={18} />,
    submenus: [],
  },
  {
    id: 4,
    title: "Operator Details",
    icon: <Box size={18} />,
    submenus: [],
  },
  {
    id: 5,
    title: "Rework / Replacement Data",
    icon: <Box size={18} />,
    submenus: [],
  },
  {
    id: 6,
    title: "Unit History",
    icon: <Box size={18} />,
    submenus: [],
  },
  {
    id: 7,
    title: "SMF IG Reference Number",
    icon: <Box size={18} />,
    submenus: [
      { id: 1, title: "IG QAQC Details", icon: <Circle size={10} /> },
      // { id: 2, title: "Traceability", icon: <Circle size={10} /> },
      { id: 3, title: "SMFIGREFNO Utilization", icon: <Circle size={10} /> },
      { id: 4, title: "SMFIGREFNO Details", icon: <Circle size={10} /> },
    ],
  },
  {
    id: 8,
    title: "Module Traceability",
    icon: <Box size={18} />,
    submenus: [
      { id: 1, title: "Date Wise", icon: <Circle size={10} /> },
      { id: 2, title: "Serial Number", icon: <Circle size={10} /> },
    ],
  },

  // {
  //   id: 4,
  //   title: "Unit History",
  //   icon: <History size={18} />,
  //   submenus: [],
  // },
  // {
  //   id: 5,
  //   title: "FLCU Diagnostic Unit Report",
  //   icon: <ClipboardList size={22} />,
  //   submenus: [],
  // },
  // {
  //   id: 2,
  //   title: "Sensor Details",
  //   icon: <Box size={18} />,
  //   submenus: [
  //     { id: 21, title: "Qualification", icon: <Circle size={10} /> },
  //     { id: 22, title: "Jig Calibaration", icon: <Circle size={10} /> },
  //     { id: 23, title: "Measurement", icon: <Circle size={10} /> },
  //     { id: 24, title: "Spot Size", icon: <Circle size={10} /> },
  //     { id: 25, title: "VVPAT ON OFF", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 3,
  //   title: "FLCU Diagnostic Unit Report",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     { id: 31, title: "New Production", icon: <Circle size={10} /> },
  //     { id: 32, title: "Field Return/Repair", icon: <Circle size={10} /> },
  //     { id: 33, title: "Date Wise Query Report", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 4,
  //   title: "Operator Details",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     // { id: 31, title: "Users", icon: <Circle size={10} /> },
  //     // { id: 32, title: "Roles", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 5,
  //   title: "SMF IG Reference Number",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     { id: 31, title: "IG QAQC Details", icon: <Circle size={10} /> },
  //     { id: 32, title: "Traceability", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 6,
  //   title: "Unit History",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     // { id: 31, title: "Module Traceability", icon: <Circle size={10} /> },
  //     // { id: 32, title: "Roles", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 7,
  //   title: "Module Traceability",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     { id: 31, title: "Date Wise", icon: <Circle size={10} /> },
  //     { id: 32, title: "Serial Number", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 8,
  //   title: "Rework/Replacement Data",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     // { id: 31, title: "Date Wise", icon: <Circle size={10} /> },
  //     // { id: 32, title: "Serial Number", icon: <Circle size={10} /> },
  //   ],
  // },
  // {
  //   id: 9,
  //   title: "Reject Details",
  //   icon: <Settings size={18} />,
  //   submenus: [
  //     // { id: 31, title: "Date Wise", icon: <Circle size={10} /> },
  //     // { id: 32, title: "Serial Number", icon: <Circle size={10} /> },
  //   ],
  // },
];

export default function TraceabilitySidebar() {
  const dispatch = useDispatch();

  const currentSelectedMenu = useSelector(
    (state) => state.traceability?.TraceabilityDetails?.currentSelectedMenu
  );
  const [openMenus, setOpenMenus] = useState(() =>
    mockMenu.reduce((acc, item) => ({ ...acc, [item.id]: true }), {})
  );

  const toggleMenu = (id) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const handleMenuSelect = (menu) => {
    dispatch(addSelectedMenu({ selectedMenu: menu.title }));
  };

  useEffect(() => {
    return () => {
      dispatch(clearSelectedMenu());
    };
  }, []);

  return (
    <div className="w-full h-[90vh] bg-gray-100  p-4 overflow-y-auto">
      <h2 className="text-xl font-bold mb-6">Traceability Modules</h2>

      {mockMenu.map((menu) => (
        <div key={menu.id} className="mb-2">
          {/* Menu Header */}
          <div
            onClick={() => handleMenuSelect(menu)}
            className={clsx(
              "flex items-center justify-between w-full px-2 py-2 rounded cursor-pointer",
              currentSelectedMenu === menu.title
                ? "bg-gray-500 text-white"
                : "hover:bg-gray-200"
            )}
          >
            <div className="flex text-start items-center gap-4 text-xs md:text-sm lg:text-lg ">
              {menu.icon}
              <span>{menu.title}</span>
            </div>
          </div>

          {/* Submenus */}
          {
            <div className="ml-6 mt-1">
              {menu.submenus.map((sub) => (
                <div
                  key={sub.id}
                  className={clsx(
                    "flex items-center gap-2 px-2 py-1  rounded cursor-pointer text-xs md:text-sm lg:text-lg",
                    currentSelectedMenu === sub.title
                      ? "bg-gray-500 text-white"
                      : "hover:bg-gray-200"
                  )}
                  onClick={() => handleMenuSelect(sub)}
                >
                  {sub.icon}
                  <span>{sub.title}</span>
                </div>
              ))}
            </div>
          }
        </div>
      ))}
    </div>
  );
}
