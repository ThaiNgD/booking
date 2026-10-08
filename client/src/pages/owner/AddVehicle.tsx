import { useState } from "react";
import { assets } from "../../assets/assets";
import Title from "../../components/Title";

interface Vehicle {
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  category: string;
  transmission: string;
  fuel_type: string;
  seating_capacity: number;
  location: string;
  description: string;
}

interface FormData {
  vehicle: Vehicle | null;
  image: File | null;
}

const AddVehicle = () => {
  const [formData, setFormData] = useState<FormData>({
    vehicle: null,
    image: null,
  });
  const onSubmitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Handle form submission logic here
  };
  return (
    <div className="px-4 py-10 md:px-10 flex-1">
      <Title
        title="Add New Car"
        subTitle="Fill in details to list a new car for booking, including pricing, availability, and car specifications."
      />
      <form onSubmit={onSubmitHandler}>
        <div className="flex items-center gap-2 w-full">
          <label htmlFor="car-image">
            <img
              src={
                formData.image
                  ? URL.createObjectURL(formData.image)
                  : assets.upload_icon
              }
              alt=""
              className="h-14 rounded cursor-pointer"
            />
            <input
              type="file"
              id="car-image"
              accept="image/*"
              hidden
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.files?.[0] || null })
              }
            />
          </label>
          <p className="text-sm text-gray-500">
            Upload a picture of your vehicle
          </p>
        </div>

        {/* Vehicle Details Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    category: e.target.value,
                  } as Vehicle,
                })
              }
            >
              <option value="">Select a category</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Van">Van</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Brand</label>
            <select
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    brand: e.target.value,
                  } as Vehicle,
                })
              }
            >
              <option value="">Select a brand</option>
              <option value="Toyota">Toyota</option>
              <option value="Honda">Honda</option>
              <option value="Ford">Ford</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Model</label>
            <input
              type="text"
              placeholder="Model"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    model: e.target.value,
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Year</label>
            <input
              type="number"
              placeholder="Year"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    year: Number(e.target.value),
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Price Per Day
            </label>
            <input
              type="number"
              placeholder="Price Per Day"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    pricePerDay: Number(e.target.value),
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Category
            </label>
            <input
              type="text"
              placeholder="Category"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    category: e.target.value,
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Transmission
            </label>
            <input
              type="text"
              placeholder="Transmission"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    transmission: e.target.value,
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Fuel Type
            </label>
            <input
              type="text"
              placeholder="Fuel Type"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    fuel_type: e.target.value,
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Seating Capacity
            </label>
            <input
              type="number"
              placeholder="Seating Capacity"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    seating_capacity: Number(e.target.value),
                  } as Vehicle,
                })
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Location
            </label>
            <input
              type="text"
              placeholder="Location"
              className="border p-2 rounded"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  vehicle: {
                    ...formData.vehicle,
                    location: e.target.value,
                  } as Vehicle,
                })
              }
            />
          </div>
          <label
            htmlFor="select"
            className="block text-sm font-medium text-gray-900"
          >
            Assigned to
          </label>
          <select
            id="select"
            name="selected"
            className="mt-2 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
          >
            <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
              <li></li>
            </ul>
          </select>
        </div>
      </form>
    </div>
  );
};

export default AddVehicle;
