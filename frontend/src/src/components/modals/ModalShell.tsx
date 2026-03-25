import type { ReactNode } from "react";
import { X } from "lucide-react";
import { motion } from "motion/react";

interface ModalShellProps {
  children: ReactNode;
  onClose: () => void;
  maxWidth?: string;
  showCloseButton?: boolean;
  closeButtonClassName?: string;
  contentClassName?: string;
  disableBackdropClose?: boolean;
}

export default function ModalShell({
  children,
  onClose,
  maxWidth = "42rem",
  showCloseButton = true,
  closeButtonClassName = "absolute top-8 right-8 z-20 text-stone-400 transition-colors hover:text-stone-900",
  contentClassName = "",
  disableBackdropClose = false,
}: ModalShellProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => {
          if (!disableBackdropClose) {
            onClose();
          }
        }}
        className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        style={{ maxWidth }}
        className={`relative my-auto w-full overflow-hidden rounded-[2.5rem] bg-white shadow-2xl ${contentClassName}`}
      >
        {showCloseButton && (
          <button onClick={onClose} className={closeButtonClassName} aria-label="Stäng modal">
            <X size={24} />
          </button>
        )}

        {children}
      </motion.div>
    </div>
  );
}
