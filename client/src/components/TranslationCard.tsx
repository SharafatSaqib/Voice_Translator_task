import { motion } from "framer-motion";
import { type Translation } from "@shared/schema";
import { format } from "date-fns";
import { Globe2, Quote } from "lucide-react";

interface TranslationCardProps {
  item: Translation;
  index: number;
}

export function TranslationCard({ item, index }: TranslationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative overflow-hidden rounded-lg sm:rounded-2xl border border-white/20 bg-white/50 p-4 sm:p-6 shadow-sm backdrop-blur-md transition-all hover:shadow-md hover:bg-white/60 dark:bg-black/20 dark:border-white/10 dark:hover:bg-black/30"
    >
      <div className="absolute top-0 right-0 p-3 sm:p-4 opacity-10 transition-opacity group-hover:opacity-20">
        <Globe2 className="h-12 w-12 sm:h-16 sm:w-16 text-primary rotate-12" />
      </div>

      <div className="relative z-10 flex flex-col gap-3 sm:gap-4">
        {/* Original Text */}
        <div className="flex gap-2 sm:gap-3">
          <Quote className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground/50 shrink-0 mt-1" />
          <div className="min-w-0">
            <p className="text-base sm:text-lg text-foreground font-medium leading-relaxed break-words">
              {item.originalText}
            </p>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mt-1">
              Original (English)
            </span>
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />

        {/* Translated Text */}
        <div className="flex gap-2 sm:gap-3">
          <Globe2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary/80 shrink-0 mt-1" />
          <div className="min-w-0">
            <p className="text-base sm:text-xl text-primary font-bold font-display leading-relaxed break-words">
              {item.translatedText}
            </p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-xs font-semibold text-primary/70 uppercase tracking-wider">
                {item.language}
              </span>
              {item.createdAt && (
                <span className="text-xs text-muted-foreground/60">
                  • {format(new Date(item.createdAt), "h:mm a")}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
