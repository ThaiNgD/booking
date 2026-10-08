import { Outlet } from "react-router-dom";
import OwnerNavbar from "../../components/layout/OwnerNavbar";
import Sidebar from "../../components/layout/Sidebar";

const Layout = () => {
  return (
    <div className="flex flex-col">
      <OwnerNavbar />
      <div className="flex flex-1">
        <Sidebar />
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
