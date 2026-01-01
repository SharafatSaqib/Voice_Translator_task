import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { api, buildUrl } from "@shared/routes";
import { insertTranslationSchema } from "@shared/schema";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // REST API Routes
  app.get(api.translations.list.path, async (req, res) => {
    const items = await storage.getTranslations();
    res.json(items);
  });

  app.delete(api.translations.clear.path, async (req, res) => {
    await storage.clearTranslations();
    res.status(204).send();
  });

  // WebSocket Server for Real-time Translation
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'translate_request') {
          const { text, targetLang, interim } = message.payload;
          
          if (!text) return;
          try {
            const completion = await openai.chat.completions.create({
              model: "gpt-3.5-turbo",
              messages: [
                { 
                  role: "system", 
                  content: `You are a translator. Translate the following text to ${targetLang}. Return ONLY the translation, no explanation.` 
                },
                { role: "user", content: text }
              ],
            });

            const translatedText = completion.choices[0].message.content?.trim() || "Translation failed";

            // Send back result
            ws.send(JSON.stringify({
              type: 'translate_result',
              payload: {
                original: text,
                translated: translatedText,
                isFinal: !interim 
              }
            }));
            if (!interim) {
              await storage.createTranslation({
                originalText: text,
                translatedText: translatedText,
                language: targetLang
              });
            }

          } catch (aiError: any) {
            console.error("OpenAI Error:", aiError);
            ws.send(JSON.stringify({
              type: 'error',
              payload: { message: "AI Translation failed: " + (aiError.message || "Unknown error") }
            }));
          }
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
    });
  });

  // Seed data if empty
  const existing = await storage.getTranslations();
  if (existing.length === 0) {
    await storage.createTranslation({
      originalText: "Hello, how are you?",
      translatedText: "Hola, ¿cómo estás?",
      language: "Spanish"
    });
    console.log("Seeded initial translation history");
  }

  return httpServer;
}
