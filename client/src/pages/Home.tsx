import { useState, useEffect } from "react";
import { useTranslations, useClearTranslations } from "@/hooks/use-translations";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useWebSocket } from "@/hooks/use-websocket";
import { LanguageSelector } from "@/components/LanguageSelector";
import { MicrophoneButton } from "@/components/MicrophoneButton";
import { TranslationCard } from "@/components/TranslationCard";
import { RealTimeTranslator } from "@/components/RealTimeTranslator";
import { RealTimeVoiceTranslator } from "@/components/RealTimeVoiceTranslator";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, AlertCircle, Volume2, History, MessageSquareDashed, Keyboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [targetLang, setTargetLang] = useState("Spanish");
  const { data: translations = [], isLoading } = useTranslations();
  const { mutate: clearHistory, isPending: isClearing } = useClearTranslations();
  const { isListening, transcript, interimTranscript, startListening, stopListening, error: speechError, resetTranscript } = useSpeechRecognition();
  const { isConnected, requestTranslation } = useWebSocket();
  const { toast } = useToast();
  
  useEffect(() => {
  }, [isListening, transcript]);

  // Handler for toggle
  const handleMicToggle = () => {
    if (isListening) {
      stopListening()
      if (transcript.trim()) {
        requestTranslation(transcript, targetLang);
        resetTranscript(); 
      }
    } else {
      if (!isConnected) {
        toast({
          title: "Connection Error",
          description: "Connecting to server...",
          variant: "destructive"
        });
        return;
      }
      startListening();
    }
  };

  // Show errors from speech API
  useEffect(() => {
    if (speechError) {
      toast({
        title: "Microphone Error",
        description: speechError,
        variant: "destructive"
      });
    }
  }, [speechError, toast]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30 relative">
      {/* Abstract Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute top-[40%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8 md:py-12">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-xl">
              <Volume2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-foreground">
                VoiceTranslator
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Real-time speech to text translation</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => clearHistory()}
            disabled={isClearing || translations.length === 0}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors text-xs sm:text-sm whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear History
          </Button>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr,320px] gap-4 sm:gap-6">
          
          {/* Left Column: Translation Interface */}
          <div className="flex flex-col min-h-[500px] lg:min-h-[600px]">
            <Tabs defaultValue="realtime" className="w-full flex flex-col flex-1">
              <TabsList className="grid w-full grid-cols-2 mb-4 shrink-0">
                <TabsTrigger value="realtime" className="flex items-center gap-2 text-xs sm:text-sm">
                  <Keyboard className="h-4 w-4 hidden sm:inline" />
                  <span>Type</span>
                </TabsTrigger>
                <TabsTrigger value="voice" className="flex items-center gap-2 text-xs sm:text-sm">
                  <Volume2 className="h-4 w-4 hidden sm:inline" />
                  <span>Voice</span>
                </TabsTrigger>
              </TabsList>

              {/* Real-time Text Translation */}
              <TabsContent value="realtime" className="flex-1 overflow-y-auto min-h-0">
                <div className="pr-2 sm:pr-4">
                  <RealTimeTranslator targetLang={targetLang} />
                </div>
              </TabsContent>

              {/* Voice Translation with Real-Time Display */}
              <TabsContent value="voice" className="flex-1 overflow-hidden flex flex-col min-h-0">
                <ScrollArea className="flex-1">
                  <div className="space-y-4 pb-6 pr-4">
                    {/* Real-Time Voice Translator */}
                    <RealTimeVoiceTranslator 
                      isListening={isListening}
                      transcript={transcript}
                      interimTranscript={interimTranscript}
                      targetLang={targetLang}
                    />

                    {/* Translation History */}
                    {translations.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-4 mt-8 pt-4 border-t border-border">
                          <History className="h-4 w-4 text-primary shrink-0" />
                          <h3 className="text-sm font-semibold font-display">Saved History</h3>
                        </div>
                        <AnimatePresence mode="popLayout">
                          {translations.map((item, i) => (
                            <TranslationCard key={item._id} item={item} index={i} />
                          ))}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* Empty State */}
                    {!isListening && translations.length === 0 && !transcript && (
                      <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center text-muted-foreground/60 border-2 border-dashed border-border rounded-3xl bg-white/30">
                        <MessageSquareDashed className="h-12 w-12 mb-4 opacity-50" />
                        <p className="text-base sm:text-lg font-medium">No translations yet</p>
                        <p className="text-xs sm:text-sm">Use the microphone to start speaking</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column: Controls */}
          <div className="flex flex-col gap-4 sm:gap-6 lg:border-l border-border/50 lg:pl-6 shrink-0">
            <div className="bg-white/50 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-white/20 dark:bg-black/20">
              <div className="flex flex-col items-center gap-6 sm:gap-8 py-3 sm:py-4">
                
                {/* Status Indicator */}
                <div className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                  ${isConnected ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}
                `}>
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                  {isConnected ? 'Server Connected' : 'Disconnected'}
                </div>

                <MicrophoneButton 
                  isListening={isListening} 
                  onClick={handleMicToggle}
                  disabled={!isConnected}
                />

                <div className="w-full h-px bg-border/50" />

                <div className="w-full">
                  <LanguageSelector 
                    value={targetLang} 
                    onChange={setTargetLang} 
                    disabled={isListening}
                  />
                  <p className="text-xs text-muted-foreground mt-2 sm:mt-3 text-center">
                    Speak in English, translate to {targetLang}.
                  </p>
                </div>
              </div>
            </div>

            {/* Hint Card */}
            <div className="bg-primary/5 rounded-2xl p-4 sm:p-5 border border-primary/10">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-primary">Pro Tip</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Speak clearly and naturally. Toggle the mic off when done speaking to process instantly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
