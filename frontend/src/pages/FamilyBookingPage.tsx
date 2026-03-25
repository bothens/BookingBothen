import AvailabilityModalSv from "@/components/modals/AvailabilityModalSv";
import FamilyReservationModal from "@/components/modals/FamilyReservationModal";
import FlightSearchModalSv from "@/components/modals/FlightSearchModalSv";
import PropertyCardSv from "@/components/PropertyCardSv";
import { defaultFlightData, properties } from "@/data/propertiesSv";
import type {
  ActiveField,
  AirportOption,
  Booking,
  BookingStep,
  FlightData,
  Property,
} from "@/types/booking";
import { safeFormat } from "@/utils/date";
import { Calendar, Compass, Heart, LogOut, Trash2, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";

const USER_STORAGE_KEY = "family_app_user";

function getStoredUser() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(USER_STORAGE_KEY);
}

export default function FamilyBookingPage() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [bookingStep, setBookingStep] = useState<BookingStep>("details");
  const [range, setRange] = useState<DateRange | undefined>();
  const [activeField, setActiveField] = useState<ActiveField>("from");
  const [userName, setUserName] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<"explore" | "bookings">("explore");
  const [currentUser, setCurrentUser] = useState<string | null>(() => getStoredUser());
  const [loginName, setLoginName] = useState(() => getStoredUser() ?? "");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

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

  function handleSetUser(name: string) {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    setCurrentUser(trimmedName);
    setLoginName(trimmedName);
    setUserName(trimmedName);
    window.localStorage.setItem(USER_STORAGE_KEY, trimmedName);
    setIsUserModalOpen(false);
  }

  function handleLogout() {
    setCurrentUser(null);
    setLoginName("");
    setUserName("");
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setIsUserModalOpen(false);
  }

  function handleReserve(property: Property) {
    setSelectedProperty(property);
    setBookingStep("details");
    setRange(undefined);
    setActiveField("from");
    setUserName(currentUser ?? "");
    setGuests(1);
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
    if (!range?.from || !range?.to || !selectedProperty || !userName.trim()) {
      return;
    }

    const newBooking: Booking = {
      id: Math.random().toString(36).slice(2, 11),
      propertyId: selectedProperty.id,
      propertyName: selectedProperty.name,
      from: range.from,
      to: range.to,
      createdAt: new Date(),
      userName: userName.trim(),
      guests,
    };

    setBookings((current) => [...current, newBooking]);
    setBookingStep("success");
  }

  function handleCancelBooking(id: string) {
    const booking = bookings.find((entry) => entry.id === id);

    if (!booking) {
      return;
    }

    if (currentUser?.toLowerCase() !== booking.userName.toLowerCase()) {
      window.alert(`Endast ${booking.userName} kan avboka denna bokning.`);
      return;
    }

    if (window.confirm(`Vill du avboka din bokning för ${booking.propertyName}?`)) {
      setBookings((current) => current.filter((entry) => entry.id !== id));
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

  function renderBackground() {
    return (
      <>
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
      </>
    );
  }

  if (!currentUser) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-50 p-6 text-stone-900">
        {renderBackground()}

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-md rounded-[3rem] border border-stone-100 bg-white p-12 text-center shadow-2xl"
        >
          <div className="mx-auto mb-10 flex h-24 w-24 items-center justify-center rounded-full bg-stone-900 text-4xl font-serif italic text-white shadow-2xl ring-8 ring-stone-50">
            B
          </div>

          <h1 className="mb-4 text-4xl font-light tracking-tight">Välkommen hem</h1>
          <p className="mx-auto mb-12 max-w-[280px] text-sm leading-relaxed text-stone-400">
            Logga in för att se familjens bokningar och boka din nästa vistelse.
          </p>

          <div className="space-y-6">
            <div className="space-y-2 text-left">
              <label className="ml-4 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                Ditt namn
              </label>
              <input
                type="text"
                value={loginName}
                placeholder="Skriv ditt namn..."
                onChange={(event) => setLoginName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSetUser(loginName);
                  }
                }}
                className="w-full rounded-3xl border border-stone-100 bg-stone-50 px-8 py-6 text-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
              />
            </div>

            <button
              type="button"
              onClick={() => handleSetUser(loginName)}
              disabled={!loginName.trim()}
              className={`w-full rounded-3xl py-6 text-lg font-medium transition-all duration-300 ${
                loginName.trim()
                  ? "bg-stone-900 text-white shadow-xl shadow-stone-200 hover:bg-stone-800 active:scale-[0.98]"
                  : "cursor-not-allowed bg-stone-100 text-stone-300"
              }`}
            >
              Logga in
            </button>
          </div>

          <p className="mt-12 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-300">
            Bothens Familjeapp
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-stone-50 text-stone-900">
      {renderBackground()}

      <div className="fixed right-8 top-8 z-40">
        <button
          type="button"
          onClick={() => {
            setLoginName(currentUser);
            setIsUserModalOpen(true);
          }}
          className="flex items-center gap-3 rounded-full border border-white/20 bg-white/80 px-5 py-3 shadow-xl backdrop-blur-xl transition-all duration-300 hover:bg-white"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-xs font-serif italic text-white">
            {currentUser.charAt(0).toUpperCase()}
          </div>
          <div className="text-left">
            <p className="text-[9px] font-bold uppercase tracking-widest text-stone-400">
              Inloggad som
            </p>
            <p className="text-xs font-medium text-stone-900">{currentUser}</p>
          </div>
        </button>
      </div>

      <nav className="fixed left-1/2 top-8 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/20 bg-white/80 px-2 py-2 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setActiveTab("explore")}
          className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 ${
            activeTab === "explore"
              ? "bg-stone-900 text-white shadow-lg"
              : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
          }`}
        >
          <Compass size={18} />
          Utforska
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("bookings")}
          className={`relative flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 ${
            activeTab === "bookings"
              ? "bg-stone-900 text-white shadow-lg"
              : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
          }`}
        >
          <Calendar size={18} />
          Familjens bokningar
          {bookings.length > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-[10px] text-white">
              {bookings.length}
            </span>
          )}
        </button>
      </nav>

      <main className="relative z-10 mx-auto max-w-4xl px-6 pb-12 pt-32 md:pb-24 md:pt-36">
        <AnimatePresence mode="wait">
          {activeTab === "explore" ? (
            <motion.div
              key="explore-view"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.3 }}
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
                  <PropertyCardSv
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
              key="bookings-view"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.3 }}
            >
              <header className="mb-16 text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-white shadow-sm"
                >
                  <Users size={20} />
                </motion.div>
                <h1 className="mb-4 text-5xl font-light tracking-tight md:text-6xl">
                  Familjens bokningar
                </h1>
                <p className="text-lg text-stone-500">Se vem som har bokat och när.</p>
              </header>

              <div className="mx-auto grid max-w-2xl gap-6">
                {bookings.length > 0 ? (
                  <AnimatePresence mode="popLayout">
                    {bookings
                      .slice()
                      .sort((left, right) => left.from.getTime() - right.from.getTime())
                      .map((booking) => {
                        const isOwnBooking =
                          currentUser.toLowerCase() === booking.userName.toLowerCase();

                        return (
                          <motion.article
                            key={booking.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="group flex items-start justify-between rounded-[2.5rem] border border-stone-100 bg-white p-8 shadow-sm transition-all duration-300 hover:shadow-md"
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-6">
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xl font-serif italic text-white shadow-inner">
                                {booking.userName.charAt(0).toUpperCase()}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="mb-2 flex items-center justify-between gap-4">
                                  <h2 className="text-xl font-medium text-stone-900">
                                    {booking.userName}
                                    {isOwnBooking && (
                                      <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-stone-500">
                                        Du
                                      </span>
                                    )}
                                  </h2>
                                  <span className="rounded-full border border-stone-100 bg-stone-50 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-stone-400">
                                    {booking.propertyName}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-stone-500">
                                  <div className="flex items-center gap-2">
                                    <Calendar size={16} className="text-stone-300" />
                                    <span className="text-sm font-medium">
                                      {safeFormat(booking.from, "d MMM")} -{" "}
                                      {safeFormat(booking.to, "d MMM, yyyy")}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Users size={16} className="text-stone-300" />
                                    <span className="text-sm">
                                      {booking.guests}{" "}
                                      {booking.guests === 1 ? "person" : "personer"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {isOwnBooking ? (
                              <button
                                type="button"
                                onClick={() => handleCancelBooking(booking.id)}
                                className="ml-4 rounded-2xl p-3 text-stone-200 transition-all duration-200 hover:bg-rose-50 hover:text-rose-500"
                                title="Ta bort bokning"
                              >
                                <Trash2 size={20} />
                              </button>
                            ) : (
                              <div
                                className="ml-4 cursor-not-allowed rounded-2xl p-3 text-stone-100"
                                title="Endast ägaren kan avboka"
                              >
                                <Trash2 size={20} />
                              </div>
                            )}
                          </motion.article>
                        );
                      })}
                  </AnimatePresence>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-[2.5rem] border border-dashed border-stone-200 bg-white p-16 text-center"
                  >
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-stone-50 text-stone-300">
                      <Users size={32} />
                    </div>
                    <h2 className="mb-2 text-xl font-medium text-stone-900">
                      Inga bokningar än
                    </h2>
                    <p className="mb-8 text-sm text-stone-400">
                      Hela familjen väntar på nästa äventyr.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("explore")}
                      className="rounded-full bg-stone-900 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-800"
                    >
                      Börja utforska
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isUserModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-stone-900/60 backdrop-blur-md"
              onClick={() => setIsUserModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              className="relative w-full max-w-md rounded-[3rem] bg-white p-12 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setIsUserModalOpen(false)}
                className="absolute right-8 top-8 text-stone-300 transition-colors hover:text-stone-900"
              >
                <X size={20} />
              </button>

              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-stone-900 text-3xl font-serif italic text-white shadow-xl">
                {loginName ? loginName.charAt(0).toUpperCase() : "B"}
              </div>

              <h3 className="mb-2 text-3xl font-light tracking-tight">Vem är du?</h3>
              <p className="mb-10 text-sm leading-relaxed text-stone-400">
                Ange ditt namn för att se familjens schema och hantera dina bokningar.
              </p>

              <div className="space-y-6">
                <input
                  type="text"
                  value={loginName}
                  placeholder="Ditt namn..."
                  onChange={(event) => setLoginName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleSetUser(loginName);
                    }
                  }}
                  className="w-full rounded-2xl border border-stone-100 bg-stone-50 px-8 py-5 text-center text-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
                />

                <button
                  type="button"
                  onClick={() => handleSetUser(loginName)}
                  disabled={!loginName.trim()}
                  className={`w-full rounded-2xl py-5 font-medium transition-all duration-300 ${
                    loginName.trim()
                      ? "bg-stone-900 text-white shadow-lg hover:bg-stone-800"
                      : "cursor-not-allowed bg-stone-100 text-stone-300"
                  }`}
                >
                  Fortsätt
                </button>

                {currentUser && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 text-xs font-medium text-rose-400 transition-colors hover:text-rose-600"
                  >
                    <LogOut size={14} />
                    Logga ut / Byt användare
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProperty && (
          <FamilyReservationModal
            property={selectedProperty}
            range={range}
            bookingStep={bookingStep}
            activeField={activeField}
            userName={userName}
            guests={guests}
            onClose={() => setSelectedProperty(null)}
            onDateSelect={handleDateSelect}
            onResetRange={handleResetRange}
            onSelectField={setActiveField}
            onConfirmReservation={handleConfirmReservation}
            onUserNameChange={setUserName}
            onGuestsChange={setGuests}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {availabilityProperty && (
          <AvailabilityModalSv
            property={availabilityProperty}
            onClose={() => setAvailabilityProperty(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isFlightModalOpen && (
          <FlightSearchModalSv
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
