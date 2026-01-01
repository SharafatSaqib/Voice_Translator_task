import { z } from "zod";
export const translationSchema = z.object({
  _id: z.string().optional(),
  originalText: z.string().min(1),
  translatedText: z.string().min(1),
  language: z.string().min(1),
  createdAt: z.date().or(z.string()).default(() => new Date()),
});

export const insertTranslationSchema = translationSchema.omit({
  _id: true,
  createdAt: true,
});

export type Translation = z.infer<typeof translationSchema>;
export type InsertTranslation = z.infer<typeof insertTranslationSchema>;

// WS Message Types
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  TRANSLATE_REQUEST: 'translate_request',
  TRANSLATE_RESULT: 'translate_result',
  ERROR: 'error'
} as const;

export const translateRequestSchema = z.object({
  text: z.string(),
  targetLang: z.string().default("Spanish")
});

export type TranslateRequest = z.infer<typeof translateRequestSchema>;

export const translateResultSchema = z.object({
  original: z.string(),
  translated: z.string(),
  isFinal: z.boolean().default(true)
});

export type TranslateResult = z.infer<typeof translateResultSchema>;
