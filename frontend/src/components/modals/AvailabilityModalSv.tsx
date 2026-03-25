import { getAvailabilityStatus } from "@/data/properties";
import type { Property } from "@/types/booking";
import { safeFormat } from "@/utils/date";
import { Calendar as CalendarIcon, Info } from "lucide-react";
import { DayPicker } from "react-day-picker";
import ModalShell from "./ModalShell";

interface AvailabilityModalSvProps {
  property: Property;
  onClose: () => void;
}

export default function AvailabilityModalSv({
  property,
  onClose,
}: AvailabilityModalSvProps) {
  return (
    <ModalShell
      onClose={onClose}
      maxWidth="32rem"
      closeButtonClassName="absolute top-8 right-8 z-20 text-stone-300 transition-colors hover:text-stone-900"
    >
      <div className="px-8 py-10">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-stone-300">
            <CalendarIcon size={12} />
            <span className="text-[9px] font-bold uppercase tracking-[0.25em]">
              Översikt
            </span>
          </div>
          <h3 className="text-2xl font-light tracking-tight text-stone-900">
            {property.name}
          </h3>
        </div>

        <div className="mb-8 flex items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-sm border border-emerald-200 bg-emerald-50" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-stone-400">
              Ledigt
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-sm border border-rose-200 bg-rose-50" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-stone-400">
              Upptaget
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-sm border border-amber-200 bg-amber-50" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-stone-400">
              Preliminärt
            </span>
          </div>
        </div>

        <div className="booking-calendar mb-8 flex flex-col items-center">
          <DayPicker
            mode="single"
            className="border-none"
            showOutsideDays
            modifiers={{
              booked: (date) =>
                getAvailabilityStatus(property.id, safeFormat(date, "yyyy-MM-dd")) === "booked",
              pending: (date) =>
                getAvailabilityStatus(property.id, safeFormat(date, "yyyy-MM-dd")) === "pending",
              available: (date) =>
                getAvailabilityStatus(property.id, safeFormat(date, "yyyy-MM-dd")) ===
                "available",
            }}
            modifiersClassNames={{
              booked: "day-booked",
              pending: "day-pending",
              available: "day-available",
            }}
          />
        </div>

        <div className="mb-6 flex items-center justify-center gap-2 text-stone-300">
          <Info size={12} />
          <p className="text-[9px] font-medium uppercase tracking-widest">
            Kontakta farfar för bokning
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full rounded-2xl bg-stone-900 py-4 text-sm font-medium text-white transition-all duration-200 hover:bg-stone-800 active:scale-[0.98]"
        >
          Stäng
        </button>
      </div>
    </ModalShell>
  );
}
