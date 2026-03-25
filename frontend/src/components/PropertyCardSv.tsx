import type { Property } from "@/types/booking";
import { Calendar as CalendarIcon, ChevronRight, MapPin, Plane } from "lucide-react";
import { motion } from "motion/react";

interface PropertyCardSvProps {
  property: Property;
  index: number;
  onReserve: (property: Property) => void;
  onViewAvailability: (property: Property) => void;
  onOpenFlights: (property: Property) => void;
}

export default function PropertyCardSv({
  property,
  index,
  onReserve,
  onViewAvailability,
  onOpenFlights,
}: PropertyCardSvProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15 }}
      className="group overflow-hidden rounded-3xl border border-stone-100 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={property.image}
          alt={property.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-medium tracking-wide backdrop-blur-md">
          <MapPin size={12} className="text-stone-400" />
          {property.location}
        </div>
      </div>

      <div className="p-8">
        <h2 className="mb-4 text-2xl font-medium">{property.name}</h2>
        <p className="mb-8 line-clamp-2 leading-relaxed text-stone-500">
          {property.description}
        </p>

        <button
          onClick={() => onReserve(property)}
          className="group/btn flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 py-4 font-medium text-white transition-all duration-200 hover:bg-stone-800 active:scale-[0.98]"
        >
          Reservera datum
          <ChevronRight
            size={18}
            className="transition-transform group-hover/btn:translate-x-1"
          />
        </button>

        <button
          onClick={() => onViewAvailability(property)}
          className="group/avail mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-50 py-4 font-medium text-stone-500 transition-all duration-200 hover:bg-stone-100 hover:text-stone-900 active:scale-[0.98]"
        >
          <CalendarIcon
            size={18}
            className="text-stone-400 transition-colors group-hover/avail:text-stone-900"
          />
          Se tillgänglighet
        </button>

        {property.id === "lgh-spanien" && (
          <button
            onClick={() => onOpenFlights(property)}
            className="group/flight mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white py-4 font-medium text-stone-600 transition-all duration-200 hover:bg-stone-50 hover:text-stone-900 active:scale-[0.98]"
          >
            <Plane
              size={18}
              className="text-stone-400 transition-colors group-hover/flight:text-stone-900"
            />
            Hitta flyg
          </button>
        )}
      </div>
    </motion.article>
  );
}
