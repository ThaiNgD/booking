import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
import Homepage from "./pages/Homepage";
import MyBookings from "./pages/MyBookings";
import VehicleDetails from "./pages/VehicleDetails";
import Vehicles from "./pages/Vehicles";
import Login from "./pages/auth/Login";
import AddVehicle from "./pages/owner/AddVehicle";
import Dashboard from "./pages/owner/Dashboard";
import Layout from "./pages/owner/Layout";
import ManageBooking from "./pages/owner/ManageBooking";
import ManageVehicles from "./pages/owner/ManageVehicles";

const App = () => {
  const [showLogin, setShowLogin] = useState(false);
  const isOwnerPath = window.location.pathname.startsWith("/owner");
  return (
    <>
      <Toaster />
      {showLogin && <Login setShowLogin={setShowLogin} />}
      {!isOwnerPath && <Navbar setShowLogin={setShowLogin} />}
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/vehicles/:id" element={<VehicleDetails />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/owner" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="add-vehicle" element={<AddVehicle />} />
          <Route path="manage-vehicles" element={<ManageVehicles />} />
          <Route path="manage-bookings" element={<ManageBooking />} />
        </Route>
      </Routes>
      {!isOwnerPath && <Footer />}
    </>
  );
};

export default App;
