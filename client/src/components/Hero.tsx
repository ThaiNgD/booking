import { useState } from "react";
import { assets, cityList } from "../assets/assets";

const Hero = () => {
  const [pickupLocation, setPickupLocation] = useState("");
  return (
    <div className="h-screen flex flex-col items-center justify-center gap-14 bg-gray-200 text-center">
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800">
        Vehicles on Rent
      </h1>
      <form
        className="flex flex-col md:flex-row items-start md:items-center
        justify-between p-6 rounded-lg md:rounded-full w-full max-w-80 md:max-w-200 bg-white shadow-[0px_8px_20px_rgba(0,0,0,0.1)]"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-10 min-md:ml-8">
          <div className="flex items-start flex-col gap-2">
            <select
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
            >
              <option value="">Pickup Location</option>
              {cityList.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <p className="px-1 text-sm text-gray-500">
              {" "}
              {pickupLocation ? pickupLocation : "Please select location"}
            </p>
          </div>
          <div className="flex items-start flex-col gap-2">
            <label htmlFor="pickupDate">Pickup Date</label>
            <input
              type="date"
              id="pickupDate"
              required
              min={new Date().toISOString().split("T")[0]}
              className="text-sm text-gray-500"
            />
          </div>
          <div className="flex items-start flex-col gap-2">
            <label htmlFor="returnDate">Return Date</label>
            <input
              type="date"
              id="returnDate"
              required
              min={new Date().toISOString().split("T")[0]}
              className="text-sm text-gray-500"
            />
          </div>
          <button className="flex items-center justify-center gap-1 px-9 py-3 max-sm:mt-4 bg-blue-400 hover:bg-blue-600 text-white rounded-full cursor-pointer">
            <img
              src={assets.search_icon}
              alt="Search Icon"
              className="brightness-300"
            />
            Search
          </button>
        </div>
      </form>
      <img src={assets.main_car} alt="car" className="max-h-64" />
    </div>
  );
};

export default Hero;
