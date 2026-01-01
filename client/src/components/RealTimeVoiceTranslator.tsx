import { useState, useEffect, useCallback, useRef } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Volume2, Zap, Check } from "lucide-react";

interface RealTimeVoiceTranslatorProps {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  targetLang: string;
}

export function RealTimeVoiceTranslator({
  isListening,
  transcript,
  interimTranscript,
  targetLang
}: RealTimeVoiceTranslatorProps) {
  const [currentTranslation, setCurrentTranslation] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationHistory, setTranslationHistory] = useState<string>("");
  const { requestRealTimeTranslation } = useWebSocket();
  const translationTimeoutRef = useRef<NodeJS.Timeout>();

  // Combine transcript for display
  const displayTranscript = transcript + (interimTranscript ? " " + interimTranscript : "");

  // Request translation whenever transcript changes (with debounce)
  useEffect(() => {
    if (displayTranscript.trim()) {
      // Clear previous timeout
      if (translationTimeoutRef.current) {
        clearTimeout(translationTimeoutRef.current);
      }

      // Set a small delay to avoid too many translation requests while speaking
      translationTimeoutRef.current = setTimeout(() => {
        setIsTranslating(true);
        requestRealTimeTranslation(displayTranscript, targetLang, (result) => {
          setCurrentTranslation(result.translated);
          setIsTranslating(false);
        });
      }, 300); // Shorter debounce for voice (300ms vs 500ms for text)
    } else {
      setCurrentTranslation("");
      setTranslationHistory("");
    }

    return () => {
      if (translationTimeoutRef.current) {
        clearTimeout(translationTimeoutRef.current);
      }
    };
  }, [displayTranscript, targetLang, requestRealTimeTranslation]);

  // Store translation when final (when speaking stops)
  useEffect(() => {
    if (!isListening && transcript.trim()) {
      // Save the final translation
      setTranslationHistory(currentTranslation);
    }
  }, [isListening, transcript, currentTranslation]);

  return (
    <div className="w-full space-y-3 sm:space-y-4">
      {isListening && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="rounded-xl sm:rounded-2xl border-2 border-primary/30 bg-primary/5 backdrop-blur-sm p-4 sm:p-6 shadow-sm"
        >
          {/* Listening Indicator */}
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-bold text-primary uppercase tracking-wider">
                Listening in Real-Time
              </span>
            </div>
          </div>

          {/* Speech Input Section */}
          <div className="mb-4 sm:mb-6">
            <p className="text-xs text-muted-foreground mb-2 font-medium">
              <Mic className="inline h-3 w-3 mr-1" />
              What you're saying:
            </p>
            <div className="min-h-16 p-3 sm:p-4 rounded-lg sm:rounded-xl border border-primary/20 bg-white/50 dark:bg-black/30 overflow-y-auto max-h-40">
              <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
                {transcript}
                {interimTranscript && (
                  <span className="text-muted-foreground italic"> {interimTranscript}</span>
                )}
                <span className="inline-block w-2 h-5 bg-primary ml-1 animate-pulse align-middle" />
              </p>
            </div>
          </div>

          {/* Translation Section */}
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-medium">
              <Volume2 className="inline h-3 w-3 mr-1" />
              Live translation to {targetLang}:
            </p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="min-h-16 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-primary/30 bg-primary/5 overflow-y-auto max-h-40"
            >
              {currentTranslation ? (
                <p className="text-sm sm:text-base font-medium text-primary leading-relaxed whitespace-pre-wrap break-words">
                  {currentTranslation}
                  {isTranslating && (
                    <span className="inline-block w-2 h-5 bg-primary ml-1 animate-pulse align-middle" />
                  )}
                </p>
              ) : (
                <p className="text-xs sm:text-sm text-muted-foreground/60 italic">
                  {isTranslating ? (
                    <>
                      <Zap className="inline h-3 w-3 mr-1 animate-pulse" />
                      Translating...
                    </>
                  ) : (
                    "Translation appears here"
                  )}
                </p>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Final Result - Shown after speaking stops */}
      <AnimatePresence>
        {!isListening && translationHistory && transcript && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-xl sm:rounded-2xl border-2 border-green-500/30 bg-green-500/5 p-4 sm:p-6 backdrop-blur-sm shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <Check className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-green-600 uppercase tracking-wider mb-3">
                  Translation Complete
                </p>

                <div className="grid grid-cols-1 gap-3 sm:gap-4">
                  {/* Original */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Original:</p>
                    <p className="text-xs sm:text-sm font-medium text-foreground bg-white/50 dark:bg-black/30 rounded-lg p-3 border border-green-500/20 overflow-y-auto max-h-24 whitespace-pre-wrap break-words">
                      {transcript}
                    </p>
                  </div>

                  {/* Translation */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium">
                      Translated to {targetLang}:
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-green-700 dark:text-green-400 bg-green-500/10 rounded-lg p-3 border border-green-500/30 overflow-y-auto max-h-24 whitespace-pre-wrap break-words">
                      {translationHistory}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground mt-3">
                  ✓ Saved to history
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!isListening && !translationHistory && !transcript && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-8 sm:py-12 text-center text-muted-foreground/60 border-2 border-dashed border-border rounded-xl sm:rounded-3xl bg-white/30"
        >
          <Mic className="h-10 sm:h-12 w-10 sm:w-12 mb-3 sm:mb-4 opacity-50" />
          <p className="text-base sm:text-lg font-medium">Ready to listen</p>
          <p className="text-xs sm:text-sm">Click the microphone button to start speaking</p>
        </motion.div>
      )}
    </div>
  );
}
