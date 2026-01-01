import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Loader2 } from "lucide-react";

interface MicrophoneButtonProps {
  isListening: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function MicrophoneButton({ isListening, onClick, disabled }: MicrophoneButtonProps) {
  return (
    <div className="relative group">
      {/* Pulsing rings when listening */}
      <AnimatePresence>
        {isListening && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 1 }}
              animate={{ opacity: [0.1, 0.3, 0], scale: [1, 1.5, 2] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full bg-primary z-0"
            />
            <motion.div
              initial={{ opacity: 0, scale: 1 }}
              animate={{ opacity: [0.1, 0.4, 0], scale: [1, 1.2, 1.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
              className="absolute inset-0 rounded-full bg-primary z-0"
            />
          </>
        )}
      </AnimatePresence>

      <button
        onClick={onClick}
        disabled={disabled}
        className={`
          relative z-10 flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full
          shadow-lg transition-all duration-300 transform
          ${disabled ? 'bg-muted cursor-not-allowed opacity-50' : ''}
          ${isListening 
            ? 'bg-destructive text-white shadow-destructive/30 scale-105 sm:scale-110 hover:bg-destructive/90' 
            : 'bg-gradient-to-br from-primary to-primary/80 text-white shadow-primary/30 hover:scale-110 hover:shadow-primary/50'
          }
        `}
      >
        <AnimatePresence mode="wait">
          {isListening ? (
            <motion.div
              key="stop"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <div className="h-6 w-6 sm:h-8 sm:w-8 rounded bg-white shadow-sm" />
            </motion.div>
          ) : (
            <motion.div
              key="mic"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <Mic className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={2.5} />
            </motion.div>
          )}
        </AnimatePresence>
      </button>
      
      <div className="absolute -bottom-9 sm:-bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className={`text-xs sm:text-sm font-medium transition-colors duration-300 ${isListening ? 'text-destructive' : 'text-muted-foreground'}`}>
          {isListening ? 'Tap to Stop' : 'Tap to Speak'}
        </span>
      </div>
    </div>
  );
}
