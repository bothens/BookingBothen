import AvailabilityModal from "@/components/modals/AvailabilityModal";
import FlightSearchModal from "@/components/modals/FlightSearchModal";
import ReservationModal from "@/components/modals/ReservationModal";
import PropertyCard from "@/components/PropertyCard";
import { defaultFlightData, properties } from "@/data/properties";
import type {
  ActiveField,
  AirportOption,
  BookingStep,
  FlightData,
  Property,
} from "@/types/booking";
import { Heart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";

export default function BookingPage() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [bookingStep, setBookingStep] = useState<BookingStep>("details");
  const [range, setRange] = useState<DateRange | undefined>();
  const [activeField, setActiveField] = useState<ActiveField>("from");

  const [availabilityProperty, setAvailabilityProperty] = useState<Property | null>(null);

  const [isFlightModalOpen, setIsFlightModalOpen] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isRedirectComplete, setIsRedirectComplete] = useState(false);
  const [flightData, setFlightData] = useState<FlightData>(defaultFlightData);
  const [airportOptions, setAirportOptions] = useState<AirportOption[]>([]);
  const [selectedAirport, setSelectedAirport] = useState<AirportOption | null>(null);
  const [isLoadingAirports, setIsLoadingAirports] = useState(false);
  const [airportError, setAirportError] = useState("");
  const [flightSearchError, setFlightSearchError] = useState("");

  const timeoutIds = useRef<number[]>([]);
  const airportRequestId = useRef(0);

  useEffect(() => {
    return () => {
      timeoutIds.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  function rememberTimeout(callback: () => void, delay: number) {
    const timeoutId = window.setTimeout(callback, delay);
    timeoutIds.current.push(timeoutId);
  }

  function handleReserve(property: Property) {
    setSelectedProperty(property);
    setBookingStep("details");
    setRange(undefined);
    setActiveField("from");
  }

  function handleDateSelect(newRange: DateRange | undefined) {
    setRange(newRange);

    if (!newRange?.from) {
      setActiveField("from");
      return;
    }

    setActiveField("to");
  }

  function handleResetRange() {
    setRange(undefined);
    setActiveField("from");
  }

  function handleConfirmReservation() {
    if (range?.from && range?.to) {
      setBookingStep("success");
    }
  }

  function resetFlightOverlay() {
    setIsRedirecting(false);
    setIsRedirectComplete(false);
  }

  function resetFlightSearchState() {
    setFlightData(defaultFlightData);
    setAirportOptions([]);
    setSelectedAirport(null);
    setIsLoadingAirports(false);
    setAirportError("");
    setFlightSearchError("");
    resetFlightOverlay();
  }

  function closeAirportDropdown() {
    setAirportOptions([]);
  }

  function getAirportLabel(airport: AirportOption) {
    return `${airport.city}, ${airport.country} (${airport.code})`;
  }

  function handleAirportInputChange(value: string) {
    setFlightData((current) => ({ ...current, from: value }));
    setSelectedAirport(null);
    setFlightSearchError("");

    if (value.trim().length < 2) {
      setAirportOptions([]);
      setAirportError("");
    }
  }

  function handleSelectAirport(airport: AirportOption) {
    setSelectedAirport(airport);
    setFlightData((current) => ({
      ...current,
      from: getAirportLabel(airport),
    }));
    setAirportOptions([]);
    setAirportError("");
    setFlightSearchError("");
  }

  function handleFlightSearch() {
    const fromValue = selectedAirport?.code ?? flightData.from.trim() ?? "";

    if (!fromValue) {
      setFlightSearchError("Välj en avreseort innan du söker.");
      return;
    }

    setFlightSearchError("");
    setIsRedirecting(true);

    rememberTimeout(() => {
      setIsRedirectComplete(true);

      rememberTimeout(() => {
        const query = new URLSearchParams({
          from: fromValue,
          startDate: flightData.departureDate,
          endDate: flightData.returnDate,
          travelers: flightData.travelers,
        });

        window.location.href = `/api/flights?${query.toString()}`;
      }, 500);
    }, 700);
  }

  useEffect(() => {
    if (!isFlightModalOpen) {
      return;
    }

    const query = flightData.from.trim();

    if (query.length < 2) {
      setAirportOptions([]);
      setIsLoadingAirports(false);
      setAirportError("");
      return;
    }

    // Avoid fetching again when the user has already picked a suggestion.
    if (selectedAirport && query === getAirportLabel(selectedAirport)) {
      return;
    }

    const currentRequestId = airportRequestId.current + 1;
    airportRequestId.current = currentRequestId;

    setIsLoadingAirports(true);
    setAirportError("");

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/airports/search?query=${encodeURIComponent(query)}`,
        );

        if (!response.ok) {
          throw new Error("Could not load airport suggestions.");
        }

        const results = (await response.json()) as AirportOption[];

        if (airportRequestId.current === currentRequestId) {
          setAirportOptions(results);
        }
      } catch {
        if (airportRequestId.current === currentRequestId) {
          setAirportOptions([]);
          setAirportError("Kunde inte hämta förslag just nu.");
        }
      } finally {
        if (airportRequestId.current === currentRequestId) {
          setIsLoadingAirports(false);
        }
      }
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [flightData.from, isFlightModalOpen, selectedAirport]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-stone-50 text-stone-900">
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-20"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000")',
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.62),rgba(245,245,244,0.95))]" />

      <main className="relative z-10 mx-auto max-w-4xl px-6 py-12 md:py-24">
        <header className="mb-16 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <Heart size={20} className="fill-rose-400 text-rose-400" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-5xl font-light tracking-tight md:text-6xl"
          >
            Boka Bothens boende
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-stone-500"
          >
            Välj var du vill spendera din nästa ledighet.
          </motion.p>
        </header>

        <section className="grid gap-8 md:grid-cols-2">
          {properties.map((property, index) => (
            <PropertyCard
              key={property.id}
              property={property}
              index={index}
              onReserve={handleReserve}
              onViewAvailability={setAvailabilityProperty}
              onOpenFlights={() => {
                resetFlightSearchState();
                setIsFlightModalOpen(true);
              }}
            />
          ))}
        </section>

        <footer className="mt-24 text-center text-sm text-stone-400">
          <p>Skapad för familjen med kärlek.</p>
        </footer>
      </main>

      <AnimatePresence>
        {selectedProperty && (
          <ReservationModal
            property={selectedProperty}
            range={range}
            bookingStep={bookingStep}
            activeField={activeField}
            onClose={() => setSelectedProperty(null)}
            onDateSelect={handleDateSelect}
            onResetRange={handleResetRange}
            onSelectField={setActiveField}
            onConfirmReservation={handleConfirmReservation}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {availabilityProperty && (
          <AvailabilityModal
            property={availabilityProperty}
            onClose={() => setAvailabilityProperty(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isFlightModalOpen && (
          <FlightSearchModal
            flightData={flightData}
            airportOptions={airportOptions}
            selectedAirport={selectedAirport}
            isLoadingAirports={isLoadingAirports}
            airportError={airportError}
            flightSearchError={flightSearchError}
            isRedirecting={isRedirecting}
            isRedirectComplete={isRedirectComplete}
            onClose={() => {
              if (!isRedirecting) {
                setIsFlightModalOpen(false);
                resetFlightSearchState();
              }
            }}
            onSearch={handleFlightSearch}
            onUpdateFlightData={setFlightData}
            onAirportInputChange={handleAirportInputChange}
            onSelectAirport={handleSelectAirport}
            onCloseAirportDropdown={closeAirportDropdown}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
