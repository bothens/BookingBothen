import type { AirportOption, FlightData } from "@/types/booking";
import { safeFormat } from "@/utils/date";
import { AlertCircle, ArrowRight, Loader2, Plane } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import ModalShell from "./ModalShell";

interface FlightSearchModalSvProps {
  flightData: FlightData;
  airportOptions: AirportOption[];
  selectedAirport: AirportOption | null;
  isLoadingAirports: boolean;
  airportError: string;
  flightSearchError: string;
  isRedirecting: boolean;
  isRedirectComplete: boolean;
  onClose: () => void;
  onSearch: () => void;
  onUpdateFlightData: (data: FlightData) => void;
  onAirportInputChange: (value: string) => void;
  onSelectAirport: (airport: AirportOption) => void;
  onCloseAirportDropdown: () => void;
}

export default function FlightSearchModalSv({
  flightData,
  airportOptions,
  selectedAirport,
  isLoadingAirports,
  airportError,
  flightSearchError,
  isRedirecting,
  isRedirectComplete,
  onClose,
  onSearch,
  onUpdateFlightData,
  onAirportInputChange,
  onSelectAirport,
  onCloseAirportDropdown,
}: FlightSearchModalSvProps) {
  const autocompleteRef = useRef<HTMLDivElement | null>(null);
  const showAirportOptions = airportOptions.length > 0;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!autocompleteRef.current?.contains(event.target as Node)) {
        onCloseAirportDropdown();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onCloseAirportDropdown]);

  return (
    <ModalShell
      onClose={onClose}
      maxWidth="36rem"
      showCloseButton={!isRedirecting}
      disableBackdropClose={isRedirecting}
    >
      <div className="p-10">
        <div className="mb-10">
          <div className="mb-2 flex items-center gap-2 text-stone-400">
            <Plane size={14} className="text-stone-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
              Reseplanering
            </span>
          </div>
          <h3 className="text-3xl font-light tracking-tight">Hitta flyg till Alicante</h3>
        </div>

        <div className="mb-10 space-y-6">
          <div ref={autocompleteRef} className="relative space-y-2">
            <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Avreseort
            </label>
            <input
              type="text"
              value={flightData.from}
              autoComplete="off"
              placeholder="Skriv stad eller flygplats"
              onChange={(event) => onAirportInputChange(event.target.value)}
              className={`w-full rounded-2xl border bg-stone-50 px-6 py-4 transition-all focus:outline-none focus:ring-2 focus:ring-stone-200 ${
                flightSearchError
                  ? "border-rose-200 ring-1 ring-rose-100"
                  : "border-stone-100"
              }`}
            />

            {isLoadingAirports && (
              <div className="pointer-events-none absolute right-5 top-[3.15rem] text-stone-400">
                <Loader2 size={18} className="animate-spin" />
              </div>
            )}

            {showAirportOptions && (
              <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
                {airportOptions.map((airport) => {
                  const label = `${airport.city}, ${airport.country} (${airport.code})`;

                  return (
                    <button
                      key={`${airport.code}-${airport.airport}`}
                      type="button"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        onSelectAirport(airport);
                      }}
                      className="flex w-full flex-col items-start gap-1 border-b border-stone-100 px-5 py-4 text-left transition-colors last:border-b-0 hover:bg-stone-50"
                    >
                      <span className="text-sm font-medium text-stone-900">{label}</span>
                      <span className="text-xs text-stone-500">{airport.airport}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedAirport && !showAirportOptions && (
              <p className="ml-2 text-xs text-emerald-600">
                Vald: {selectedAirport.city}, {selectedAirport.country} ({selectedAirport.code})
              </p>
            )}

            {airportError && (
              <p className="ml-2 flex items-center gap-2 text-xs text-rose-500">
                <AlertCircle size={14} />
                {airportError}
              </p>
            )}

            {flightSearchError && (
              <p className="ml-2 flex items-center gap-2 text-xs text-rose-500">
                <AlertCircle size={14} />
                {flightSearchError}
              </p>
            )}

            {!airportError &&
              !flightSearchError &&
              flightData.from.trim().length > 0 &&
              flightData.from.trim().length < 2 && (
                <p className="ml-2 text-xs text-stone-400">
                  Skriv minst 2 tecken för att se förslag.
                </p>
              )}

            {!airportError &&
              !isLoadingAirports &&
              flightData.from.trim().length >= 2 &&
              !selectedAirport &&
              !showAirportOptions && (
                <p className="ml-2 text-xs text-stone-400">
                  Inga träffar just nu. Du kan ändå söka med texten du skrivit.
                </p>
              )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                Avresa
              </label>
              <input
                type="date"
                value={flightData.departureDate}
                onChange={(event) =>
                  onUpdateFlightData({
                    ...flightData,
                    departureDate: event.target.value,
                  })
                }
                className="w-full rounded-2xl border border-stone-100 bg-stone-50 px-4 py-4 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
              />
            </div>

            <div className="space-y-2">
              <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                Hemresa
              </label>
              <input
                type="date"
                value={flightData.returnDate}
                onChange={(event) =>
                  onUpdateFlightData({
                    ...flightData,
                    returnDate: event.target.value,
                  })
                }
                className="w-full rounded-2xl border border-stone-100 bg-stone-50 px-4 py-4 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Antal resenärer
            </label>
            <select
              value={flightData.travelers}
              onChange={(event) =>
                onUpdateFlightData({ ...flightData, travelers: event.target.value })
              }
              className="w-full appearance-none rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
            >
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "resenär" : "resenärer"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="flex w-full items-center justify-center gap-3 rounded-2xl bg-stone-900 py-5 font-medium text-white transition-all duration-200 hover:bg-stone-800 active:scale-[0.98]"
        >
          Sök flyg
          <ArrowRight size={20} />
        </button>
      </div>

      <AnimatePresence>
        {isRedirecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 p-10 text-center backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-8"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  className="h-24 w-24 rounded-full border-4 border-stone-100 border-t-stone-900"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Plane size={32} className="text-stone-900" />
                </div>
              </div>
            </motion.div>

            <h4 className="text-2xl font-medium">
              {isRedirectComplete ? "Redo! Skickar dig vidare..." : "Söker bästa flygen..."}
            </h4>

            <div className="mt-8 w-full max-w-xs space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 py-3">
                <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
                  Från
                </span>
                <span className="font-medium">{flightData.from}</span>
              </div>
              <div className="flex items-center justify-between border-b border-stone-100 py-3">
                <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
                  Till
                </span>
                <span className="font-medium">Alicante</span>
              </div>
              <div className="flex items-center justify-between border-b border-stone-100 py-3">
                <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
                  Datum
                </span>
                <span className="text-sm font-medium">
                  {safeFormat(flightData.departureDate, "d MMM")} -{" "}
                  {safeFormat(flightData.returnDate, "d MMM")}
                </span>
              </div>
            </div>

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: isRedirectComplete ? "100%" : "60%" }}
              className="mt-12 h-1 rounded-full bg-stone-900 transition-all duration-1000"
              style={{ maxWidth: "200px" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </ModalShell>
  );
}
