import AvailabilityModal from "@/components/modals/AvailabilityModal";
import FlightSearchModal from "@/components/modals/FlightSearchModal";
import ReservationModal from "@/components/modals/ReservationModal";
import PropertyCard from "@/components/PropertyCard";
import { defaultFlightData, properties } from "@/data/properties";
import type {
  ActiveField,
  AirportOption,
  Booking,
  BookingStep,
  FlightData,
  Property,
} from "@/types/booking";
import { safeFormat } from "@/utils/date";
import { Calendar, Compass, Heart, MapPin, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";

export default function BookingManagementPage() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [bookingStep, setBookingStep] = useState<BookingStep>("details");
  const [range, setRange] = useState<DateRange | undefined>();
  const [activeField, setActiveField] = useState<ActiveField>("from");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<"explore" | "bookings">("explore");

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
    if (range?.from && range?.to && selectedProperty) {
      const newBooking: Booking = {
        id: Math.random().toString(36).slice(2, 11),
        propertyId: selectedProperty.id,
        propertyName: selectedProperty.name,
        from: range.from,
        to: range.to,
        createdAt: new Date(),
        userName: "Okand",
        guests: 1,
      };

      setBookings((current) => [...current, newBooking]);
      setBookingStep("success");
    }
  }

  function handleCancelBooking(id: string) {
    setBookings((current) => current.filter((booking) => booking.id !== id));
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
        className="pointer-events-none fixed inset-0 z-0 opacity-35"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000")',
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.22),rgba(245,245,244,0.68))]" />

      <nav className="fixed left-1/2 top-8 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/60 bg-white/75 p-2 shadow-lg shadow-stone-200/50 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setActiveTab("explore")}
          className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-all ${
            activeTab === "explore"
              ? "bg-stone-900 text-white"
              : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          }`}
        >
          <Compass size={16} />
          Explore
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("bookings")}
          className={`relative flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-all ${
            activeTab === "bookings"
              ? "bg-stone-900 text-white"
              : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          }`}
        >
          <Calendar size={16} />
          My Bookings
          {bookings.length > 0 && (
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                activeTab === "bookings"
                  ? "bg-white/20 text-white"
                  : "bg-stone-900 text-white"
              }`}
            >
              {bookings.length}
            </span>
          )}
        </button>
      </nav>

      <main className="relative z-10 mx-auto max-w-4xl px-6 pb-12 pt-32 md:pb-24 md:pt-36">
        <AnimatePresence mode="wait">
          {activeTab === "explore" ? (
            <motion.div
              key="explore"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.28 }}
            >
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
            </motion.div>
          ) : (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.28 }}
              className="mx-auto max-w-2xl"
            >
              <header className="mb-10 text-center">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
                  <Calendar size={20} className="text-stone-700" />
                </div>
                <h1 className="mb-3 text-4xl font-light tracking-tight md:text-5xl">
                  Mina bokningar
                </h1>
                <p className="text-stone-500">
                  Här ser du alla bokningar du har lagt till.
                </p>
              </header>

              {bookings.length === 0 ? (
                <div className="rounded-[2rem] border border-stone-100 bg-white px-8 py-14 text-center shadow-sm">
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                    <Compass size={28} />
                  </div>
                  <h2 className="mb-3 text-2xl font-medium">Inga bokningar än</h2>
                  <p className="mx-auto mb-8 max-w-md text-stone-500">
                    När du bekräftar en bokning i Explore-vyn dyker den upp här.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("explore")}
                    className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 font-medium text-white transition-colors hover:bg-stone-800"
                  >
                    <Compass size={16} />
                    Go to Explore
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings
                    .slice()
                    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
                    .map((booking) => (
                      <article
                        key={booking.id}
                        className="rounded-[2rem] border border-stone-100 bg-white p-6 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-stone-400">
                              <MapPin size={14} />
                              Familjeboende
                            </div>
                            <h2 className="text-2xl font-medium text-stone-900">
                              {booking.propertyName}
                            </h2>
                            <div className="mt-4 flex items-center gap-2 text-stone-500">
                              <Calendar size={16} className="text-stone-400" />
                              <span>
                                {safeFormat(booking.from, "d MMM yyyy")} -{" "}
                                {safeFormat(booking.to, "d MMM yyyy")}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-stone-400">
                              Bokad {safeFormat(booking.createdAt, "d MMM yyyy")}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCancelBooking(booking.id)}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-500 transition-colors hover:bg-rose-50 hover:text-rose-500"
                            aria-label={`Ta bort bokning för ${booking.propertyName}`}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </article>
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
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
