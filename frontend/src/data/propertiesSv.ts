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

export const defaultFlightData: FlightData = {
  from: "Stockholm",
  departureDate: "2026-04-20",
  returnDate: "2026-04-29",
  travelers: "2",
};

export function getAvailabilityStatus(
  _propertyId?: string,
  _dateString?: string,
): AvailabilityStatus {
  return "available";
}
