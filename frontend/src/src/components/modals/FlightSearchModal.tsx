import type { FlightData } from "@/types/booking";
import { safeFormat } from "@/utils/date";
import { ArrowRight, Plane } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import ModalShell from "./ModalShell";

interface FlightSearchModalProps {
  flightData: FlightData;
  isRedirecting: boolean;
  isRedirectComplete: boolean;
  onClose: () => void;
  onSearch: () => void;
  onUpdateFlightData: (data: FlightData) => void;
}

export default function FlightSearchModal({
  flightData,
  isRedirecting,
  isRedirectComplete,
  onClose,
  onSearch,
  onUpdateFlightData,
}: FlightSearchModalProps) {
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
          <div className="space-y-2">
            <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Avreseort
            </label>
            <input
              type="text"
              value={flightData.from}
              onChange={(event) =>
                onUpdateFlightData({ ...flightData, from: event.target.value })
              }
              className="w-full rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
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
                  {safeFormat(flightData.departureDate, "d MMM")} –{" "}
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
