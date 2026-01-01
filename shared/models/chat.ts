import { z } from "zod";

// Zod schema for conversations
export const conversationSchema = z.object({
  _id: z.string().optional(),
  title: z.string().min(1),
  createdAt: z.date().or(z.string()).default(() => new Date()),
});

// Zod schema for messages
export const messageSchema = z.object({
  _id: z.string().optional(),
  conversationId: z.string(),
  role: z.string(),
  content: z.string().min(1),
  createdAt: z.date().or(z.string()).default(() => new Date()),
});

export const insertConversationSchema = conversationSchema.omit({
  _id: true,
  createdAt: true,
});

export const insertMessageSchema = messageSchema.omit({
  _id: true,
  createdAt: true,
});

export type Conversation = z.infer<typeof conversationSchema>;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = z.infer<typeof messageSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

