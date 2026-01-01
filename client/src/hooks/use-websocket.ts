import { useEffect, useRef, useState, useCallback } from "react";
import { WS_EVENTS, type TranslateResult } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

type TranslationCallback = (result: TranslateResult) => void;

export function useWebSocket() {
  const socketRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastTranslation, setLastTranslation] = useState<TranslateResult | null>(null);
  const callbackRef = useRef<TranslationCallback | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setIsConnected(true);
      console.log("WebSocket connected");
    };

    socket.onclose = () => {
      setIsConnected(false);
      console.log("WebSocket disconnected");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsConnected(false);
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        switch (message.type) {
          case WS_EVENTS.TRANSLATE_RESULT:
            setLastTranslation(message.payload);
            
            // Call the callback if one is set (for real-time translations)
            if (callbackRef.current) {
              callbackRef.current(message.payload);
            }
            
            // Only save to DB if it's a final translation (has isFinal flag or no interim flag)
            if (message.payload.isFinal !== false) {
              // Invalidate the list to show the new item saved in DB
              queryClient.invalidateQueries({ queryKey: [api.translations.list.path] });
            }
            break;
            
          case WS_EVENTS.ERROR:
            toast({
              title: "Translation Error",
              description: message.payload?.message || "Unknown error",
              variant: "destructive"
            });
            break;
        }
      } catch (e) {
        console.error("Failed to parse WebSocket message", e);
      }
    };

    socketRef.current = socket;

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [toast, queryClient]);

  const requestTranslation = useCallback((text: string, targetLang: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: WS_EVENTS.TRANSLATE_REQUEST,
        payload: { text, targetLang }
      }));
    } else {
      toast({
        title: "Connection Error",
        description: "Not connected to translation server",
        variant: "destructive"
      });
    }
  }, [toast]);

  const requestRealTimeTranslation = useCallback((
    text: string, 
    targetLang: string, 
    callback?: TranslationCallback
  ) => {
    // Set the callback for this request
    if (callback) {
      callbackRef.current = callback;
    }

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: WS_EVENTS.TRANSLATE_REQUEST,
        payload: { text, targetLang, interim: true } // Mark as interim for real-time
      }));
    } else {
      toast({
        title: "Connection Error",
        description: "Not connected to translation server",
        variant: "destructive"
      });
    }
  }, [toast]);

  return { 
    isConnected, 
    requestTranslation, 
    requestRealTimeTranslation,
    lastTranslation 
  };
}
