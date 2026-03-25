export type AvailabilityStatus = "booked" | "pending" | "available";
export type BookingStep = "details" | "success";
export type ActiveField = "from" | "to";

export interface Property {
  id: string;
  name: string;
  location: string;
  description: string;
  image: string;
}

export interface FlightData {
  from: string;
  departureDate: string;
  returnDate: string;
  travelers: string;
}

export interface AirportOption {
  city: string;
  airport: string;
  code: string;
  country: string;
}

export interface Booking {
  id: string;
  propertyId: string;
  propertyName: string;
  from: Date;
  to: Date;
  createdAt: Date;
  userName: string;
  guests: number;
}
