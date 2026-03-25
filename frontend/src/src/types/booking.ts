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
