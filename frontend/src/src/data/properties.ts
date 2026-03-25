import type { AvailabilityStatus, FlightData, Property } from "@/types/booking";

export const properties: Property[] = [
  {
    id: "sjo-boden",
    name: "Sjöboden",
    location: "Sverige",
    description: "Boka boende hos farfars sjöbod.",
    image: "https://i.ibb.co/R4VMvnnL/image.png",
  },
  {
    id: "lgh-spanien",
    name: "Lägenhet Spanien",
    location: "Spanien",
    description: "Boka boende hos farfars lägenhet i Spanien.",
    image:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000",
  },
];

export const availabilityData: Record<string, Record<string, AvailabilityStatus>> = {
  "sjo-boden": {
    "2026-04-10": "booked",
    "2026-04-11": "booked",
    "2026-04-12": "pending",
    "2026-05-01": "booked",
    "2026-05-02": "booked",
    "2026-05-03": "booked",
    "2026-06-12": "pending",
    "2026-06-13": "pending",
  },
  "lgh-spanien": {
    "2026-04-15": "booked",
    "2026-04-16": "booked",
    "2026-04-17": "booked",
    "2026-04-25": "pending",
    "2026-04-26": "pending",
    "2026-05-10": "booked",
    "2026-05-11": "booked",
    "2026-07-01": "pending",
  },
};

export const defaultFlightData: FlightData = {
  from: "Stockholm",
  departureDate: "2026-04-20",
  returnDate: "2026-04-29",
  travelers: "2",
};

export function getAvailabilityStatus(
  propertyId: string,
  dateString: string,
): AvailabilityStatus {
  return availabilityData[propertyId]?.[dateString] ?? "available";
}
