import { useState, useCallback, useEffect } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Globe2, Type, Zap } from "lucide-react";
import { debounce } from "lodash-es";

interface RealTimeTranslatorProps {
  targetLang: string;
}

export function RealTimeTranslator({ targetLang }: RealTimeTranslatorProps) {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const { isConnected, requestRealTimeTranslation } = useWebSocket();

  // Debounced translation function
  const handleTranslate = useCallback(
    debounce((text: string) => {
      if (text.trim()) {
        setIsTranslating(true);
        requestRealTimeTranslation(text, targetLang, (result) => {
          setTranslatedText(result.translated);
          setIsTranslating(false);
        });
      } else {
        setTranslatedText("");
      }
    }, 500),
    [targetLang, requestRealTimeTranslation]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setInputText(text);
    handleTranslate(text);
  };

  return (
    <div className="w-full space-y-4 sm:space-y-6">
      {/* Input Section */}
      <div className="space-y-2 sm:space-y-3">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Type className="h-4 w-4 text-muted-foreground shrink-0" />
          Enter Text to Translate
        </Label>
        <textarea
          placeholder="Type or paste text to translate..."
          value={inputText}
          onChange={(e) => {
            const text = e.target.value;
            setInputText(text);
            handleTranslate(text);
          }}
          disabled={!isConnected}
          className="w-full text-sm sm:text-base min-h-28 sm:min-h-32 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-border/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none bg-background dark:bg-muted/30"
        />
        <p className="text-xs text-muted-foreground">
          {inputText.length} characters • {isConnected ? "✓ Ready to translate" : "Connecting..."}
        </p>
      </div>

      {/* Translation Display Section */}
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Label className="flex items-center gap-2 text-sm font-semibold">
            <Globe2 className="h-4 w-4 text-primary shrink-0" />
            <span>Translation to {targetLang}</span>
          </Label>
          {isTranslating && (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary/10 text-xs font-medium text-primary">
              <Zap className="h-3 w-3 animate-pulse" />
              <span className="hidden sm:inline">Translating...</span>
            </span>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative"
        >
          <div className="min-h-28 sm:min-h-32 p-3 sm:p-4 rounded-lg sm:rounded-xl border-2 border-primary/30 bg-primary/5 backdrop-blur-sm overflow-y-auto max-h-64">
            {translatedText ? (
              <p className="text-sm sm:text-base font-medium text-primary leading-relaxed whitespace-pre-wrap break-words">
                {translatedText}
              </p>
            ) : inputText ? (
              <p className="text-sm text-muted-foreground italic">
                {isTranslating ? "Translating your text..." : "Waiting for translation..."}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground/50">
                Start typing to see real-time translations
              </p>
            )}
          </div>

          {/* Animated Border for Active State */}
          {isTranslating && (
            <div className="absolute inset-0 rounded-lg sm:rounded-xl border-2 border-primary/50 animate-pulse pointer-events-none" />
          )}
        </motion.div>

        {translatedText && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-xs text-green-600 bg-green-50 dark:bg-green-950/30 px-3 py-2 rounded-lg border border-green-200 dark:border-green-900/50"
          >
            <span className="h-2 w-2 bg-green-600 rounded-full" />
            <span>Translation ready to use</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
