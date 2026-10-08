interface Vehicle {
  _id: string;
  owner: string;
  brand: string;
  model: string;
  image: string;
  year: number;
  category: string;
  seating_capacity: number;
  fuel_type: string;
  transmission: string;
  pricePerDay: number;
  location: string;
  description: string;
  isAvaliable: boolean;
  createdAt: string;
}

interface Booking {
  _id: string;
  car: Vehicle;
  user: string;
  owner: string;
  pickupDate: string;
  returnDate: string;
  status: string;
  price: number;
  createdAt: string;
}

export type { Booking, Vehicle };
