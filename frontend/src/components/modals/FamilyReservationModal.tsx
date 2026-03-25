import type { ActiveField, BookingStep, Property } from "@/types/booking";
import { safeFormat } from "@/utils/date";
import { ArrowRight, CheckCircle2, Heart, Users } from "lucide-react";
import { motion } from "motion/react";
import { DayPicker, type DateRange } from "react-day-picker";
import ModalShell from "./ModalShell";

interface FamilyReservationModalProps {
  property: Property;
  range: DateRange | undefined;
  bookingStep: BookingStep;
  activeField: ActiveField;
  userName: string;
  guests: number;
  onClose: () => void;
  onDateSelect: (range: DateRange | undefined) => void;
  onResetRange: () => void;
  onSelectField: (field: ActiveField) => void;
  onConfirmReservation: () => void;
  onUserNameChange: (value: string) => void;
  onGuestsChange: (value: number) => void;
}

export default function FamilyReservationModal({
  property,
  range,
  bookingStep,
  activeField,
  userName,
  guests,
  onClose,
  onDateSelect,
  onResetRange,
  onSelectField,
  onConfirmReservation,
  onUserNameChange,
  onGuestsChange,
}: FamilyReservationModalProps) {
  const canConfirm = Boolean(range?.from && range?.to && userName.trim());

  return (
    <ModalShell onClose={onClose} maxWidth="42rem">
      {bookingStep === "details" ? (
        <div className="p-10">
          <div className="mb-10">
            <div className="mb-2 flex items-center gap-2 text-stone-400">
              <Heart size={14} className="fill-rose-400 text-rose-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                Familjebokning
              </span>
            </div>
            <h3 className="text-4xl font-light tracking-tight">{property.name}</h3>
          </div>

          <div className="mb-12 space-y-10">
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  onResetRange();
                  onSelectField("from");
                }}
                className={`relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 ${
                  activeField === "from"
                    ? "border-stone-900 bg-white ring-1 ring-stone-900"
                    : "border-stone-100 bg-stone-50 hover:bg-stone-100"
                }`}
              >
                {activeField === "from" && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-0 top-0 h-full w-1 bg-stone-900"
                  />
                )}
                <p
                  className={`mb-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    activeField === "from" ? "text-stone-900" : "text-stone-400"
                  }`}
                >
                  Ankomst
                </p>
                <p
                  className={`text-lg font-medium transition-colors ${
                    activeField === "from" ? "text-stone-900" : "text-stone-500"
                  }`}
                >
                  {safeFormat(range?.from, "d MMM, yyyy", "Välj datum")}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (range?.from) {
                    onSelectField("to");
                  }
                }}
                className={`relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 ${
                  activeField === "to"
                    ? "border-stone-900 bg-white ring-1 ring-stone-900"
                    : "border-stone-100 bg-stone-50 hover:bg-stone-100"
                } ${!range?.from ? "cursor-not-allowed opacity-50" : ""}`}
              >
                {activeField === "to" && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-0 top-0 h-full w-1 bg-stone-900"
                  />
                )}
                <p
                  className={`mb-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    activeField === "to" ? "text-stone-900" : "text-stone-400"
                  }`}
                >
                  Avresa
                </p>
                <p
                  className={`text-lg font-medium transition-colors ${
                    activeField === "to" ? "text-stone-900" : "text-stone-500"
                  }`}
                >
                  {safeFormat(range?.to, "d MMM, yyyy", "Välj datum")}
                </p>
              </button>
            </div>

            <div className="flex flex-col items-center">
              <DayPicker
                mode="range"
                selected={range}
                onSelect={onDateSelect}
                className="booking-calendar border-none"
                showOutsideDays
              />

              {(range?.from || range?.to) && (
                <button
                  type="button"
                  onClick={onResetRange}
                  className="mt-4 text-xs text-stone-400 underline underline-offset-4 transition-colors hover:text-stone-900"
                >
                  Rensa val
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                  Ditt namn
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(event) => onUserNameChange(event.target.value)}
                  placeholder="För- och efternamn"
                  className="w-full rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
                />
              </div>

              <div className="space-y-2">
                <label className="ml-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                  Antal personer
                </label>
                <div className="relative">
                  <Users
                    size={16}
                    className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <select
                    value={guests}
                    onChange={(event) => onGuestsChange(Number(event.target.value))}
                    className="w-full appearance-none rounded-2xl border border-stone-100 bg-stone-50 px-6 py-4 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-stone-200"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? "person" : "personer"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onConfirmReservation}
            disabled={!canConfirm}
            className={`flex w-full items-center justify-center gap-3 rounded-2xl py-5 font-medium transition-all duration-300 ${
              canConfirm
                ? "bg-stone-900 text-white shadow-lg shadow-stone-200 hover:bg-stone-800 active:scale-[0.98]"
                : "cursor-not-allowed bg-stone-100 text-stone-400"
            }`}
          >
            Bekräfta bokning
            {canConfirm && <ArrowRight size={20} />}
          </button>
        </div>
      ) : (
        <div className="p-12 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-500"
          >
            <CheckCircle2 size={40} />
          </motion.div>
          <h3 className="mb-4 text-3xl font-medium">
            Klart{userName.trim() ? `, ${userName.split(" ")[0]}!` : "!"}
          </h3>
          <p className="mb-10 leading-relaxed text-stone-500">
            Din bokning för <strong>{property.name}</strong> ({guests}{" "}
            {guests === 1 ? "person" : "personer"}) från{" "}
            <span className="font-medium text-stone-900">
              {safeFormat(range?.from, "d MMM")} till {safeFormat(range?.to, "d MMM")}
            </span>{" "}
            är nu registrerad. Vi ses då!
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl bg-stone-100 py-4 font-medium text-stone-900 transition-all duration-200 hover:bg-stone-200 active:scale-[0.98]"
          >
            Stäng
          </button>
        </div>
      )}
    </ModalShell>
  );
}
