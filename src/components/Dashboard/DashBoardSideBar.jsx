// Sidebar.jsx
import { useEffect, useState } from "react";
import { Wrench, CheckSquare, ClipboardList } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  addSelectedMenu,
  clearSelectedMenu,
} from "../../redux/reducers/Traceability_Reducer";
import clsx from "clsx";

const mockMenu = [
  {
    id: 1,
    title: "Total Order Qty",
    icon: <CheckSquare size={18} />,
    submenus: [],
  },
  {
    id: 2,
    title: "Production vs Rework Count",
    icon: <Wrench size={24} />,
    submenus: [],
  },
  {
    id: 3,
    title: "Rework Analysis",
    icon: <ClipboardList size={18} />,
    submenus: [],
  },

  // {
  //   id: 2,
  //   title: "Total Order Qty Vs Total Manufactured",
  //   icon: <CheckSquare size={18} />,
  //       // submenus: [
  //   { id: 11, title: "Unit Serial Number", icon: <Circle size={10} /> },
  //   { id: 12, title: "PCB Serial Number", icon: <Circle size={10} /> },
  // ],
  // },
];

export default function DashboardSidebar() {
  const dispatch = useDispatch();

  const currentSelectedMenu = useSelector(
    (state) => state.traceability?.TraceabilityDetails?.currentSelectedMenu,
  );
  const [openMenus, setOpenMenus] = useState(() =>
    mockMenu.reduce((acc, item) => ({ ...acc, [item.id]: true }), {}),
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
      <h2 className="text-xl font-bold mb-6">Dashboard Modules</h2>

      {mockMenu.map((menu) => (
        <div key={menu.id} className="mb-2">
          {/* Menu Header */}
          <div
            onClick={() => handleMenuSelect(menu)}
            className={clsx(
              "flex items-center justify-between w-full px-2 py-2 rounded cursor-pointer",
              currentSelectedMenu === menu.title
                ? "bg-gray-500 text-white"
                : "hover:bg-gray-200",
            )}
          >
            <div className="flex text-start items-center gap-4 text-xs sm:text-xs md:text-sm lg:text-lg ">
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
                      : "hover:bg-gray-200",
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
