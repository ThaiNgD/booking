import { useEffect, useState } from "react";
import { assets, dummyCarData } from "../../assets/assets";
import Title from "../../components/Title";
import type { Vehicle } from "./interface";

const ManageVehicles = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const currency = import.meta.env.VITE_CURRENCY || "$";
  useEffect(() => {
    // Fetch vehicles from the API and set them in state
    const fetchVehicles = async () => {
      try {
        setVehicles(dummyCarData);
      } catch (error) {
        console.error("Error fetching vehicles:", error);
      }
    };

    fetchVehicles();
  }, []);

  return (
    <div className="px-4 pt-10 md:px-10 w-full">
      <Title
        title="Manage Vehicles"
        subTitle="View all listed vehicles, update their details, or remove them from the booking platform."
      />

      <div className="max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6">
        <table className="w-full border-collapse text-left text-sm text-gray-600">
          <thead className="text-gray-500">
            <tr>
              <th className="p-3 text-center font-medium">Car</th>
              <th className="p-3 text-center font-medium max-md:hidden">
                Category
              </th>
              <th className="p-3 text-center font-medium">Price</th>
              <th className="p-3 text-center font-medium max-md:hidden">
                Status
              </th>
              <th className="p-3 text-center font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((vehicle, index) => (
              <tr key={index} className="border-t border-borderColor">
                <td className="p-3 flex items-center gap-3">
                  <img
                    src={vehicle.image}
                    alt=""
                    className="h-12 w-12 aspect-square rounded-md object-cover"
                  />
                  <div className="max-md:hidden">
                    <p className="font-medium">
                      {vehicle.brand} {vehicle.model}
                    </p>
                    <p className="text-xs text-gray-500">
                      {vehicle.seating_capacity} seats, {vehicle.transmission}
                      {vehicle.transmission}
                    </p>
                  </div>
                </td>

                <td className="p-3 max-md:hidden">{vehicle.category}</td>
                <td className="p-3">
                  {currency}
                  {vehicle.pricePerDay}/day
                </td>
                <td className="p-3 max-md:hidden">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${vehicle.isAvaliable ? "bg-green-100 text-green-500" : "bg-red-100  text-red-500"}`}
                  >
                    {vehicle.isAvaliable ? "Available" : "Unavailable"}
                  </span>
                </td>

                <td className="flex items-center p-3">
                  <img
                    src={
                      vehicle.isAvaliable
                        ? assets.eye_close_icon
                        : assets.eye_icon
                    }
                    alt=""
                    className="cursor-pointer"
                  />
                  <img
                    src={assets.delete_icon}
                    alt=""
                    className="cursor-pointer"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageVehicles;
