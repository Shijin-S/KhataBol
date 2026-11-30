import React, { useState, useEffect } from 'react';
import { useKhata } from '../context/KhataContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import { VoiceParseResponse, VoiceCorrectResponse } from '../types/khata';

interface VoiceConsoleProps {
  onOpenSummary: () => void;
}

const TEST_CHIPS = [
  {
    label: 'Credit (Ramesh ₹430)',
    phrase: 'Ramesh took 2 kg sugar and 1 liter oil on credit, 430 rupees total, due Friday',
  },
  {
    label: 'Correction (₹340 not ₹430)',
    phrase: 'No, 340 not 430',
  },
  {
    label: 'Payment (Suresh ₹500)',
    phrase: 'Suresh paid 500 cash',
  },
  {
    label: "Daily Summary Query",
    phrase: "What is today's summary?",
  },
  {
    label: 'Hindi / Hinglish Credit',
    phrase: 'Ramesh ne 2 packet doodh udhaar liya, 60 rupaye',
  },
];

export const VoiceConsole: React.FC<VoiceConsoleProps> = ({ onOpenSummary }) => {
  const {
    preferredLanguage,
    activeEntry,
    setActiveEntry,
    setAppliedCorrection,
    createTransaction,
    refreshLedger,
  } = useKhata();

  const [inputVal, setInputVal] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const {
    transcript,
    isListening,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition(preferredLanguage);

  const {
    isSpeaking,
    speak,
    stop: stopTTS,
    replay: replayTTS,
    lastSpokenText,
  } = useTextToSpeech(preferredLanguage);

  // Sync transcript from speech recognition into input field
  useEffect(() => {
    if (transcript) {
      setInputVal(transcript);
    }
  }, [transcript]);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      setInputVal('');
      resetTranscript();
      startListening();
    }
  };

  const handleProcessPhrase = async (textToProcess?: string) => {
    const text = (textToProcess || inputVal || transcript).trim();
    if (!text || isProcessing) return;

    setIsProcessing(true);
    setFeedback(null);

    try {
      const lower = text.toLowerCase();
      const isCorrectionPhrasing =
        lower.startsWith('no,') ||
        lower.startsWith('no ') ||
        lower.startsWith('change ') ||
        lower.includes(' not ');

      // If activeEntry exists and the user phrase indicates a correction
      if (activeEntry && isCorrectionPhrasing) {
        const correctRes = await fetch('/api/voice/correct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: text,
            activeEntry,
          }),
        });

        if (correctRes.ok) {
          const resData: VoiceCorrectResponse = await correctRes.json();
          if (resData.success) {
            setAppliedCorrection(resData.appliedCorrection);
            setActiveEntry(resData.updatedEntry);
            await refreshLedger();
            setFeedback(resData.readbackMessage);
            speak(resData.readbackMessage, preferredLanguage);
            setInputVal('');
            resetTranscript();
            setIsProcessing(false);
            return;
          }
        }
      }

      // Default: POST /api/voice/parse
      const parseRes = await fetch('/api/voice/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          preferredLanguage,
          activeEntry: activeEntry || null,
          commit: false,
        }),
      });

      if (!parseRes.ok) {
        throw new Error(`Parse failed: ${parseRes.statusText}`);
      }

      const parseData: VoiceParseResponse = await parseRes.json();

      if (parseData.intent === 'QUERY_SUMMARY') {
        setFeedback(parseData.readbackMessage || "Opening today's summary.");
        speak(parseData.readbackMessage || "Opening today's summary.", preferredLanguage);
        onOpenSummary();
      } else if (
        (parseData.intent === 'LOG_CREDIT' || parseData.intent === 'LOG_PAYMENT') &&
        parseData.data?.customerName &&
        parseData.data?.amount
      ) {
        // Commit transaction
        const commitResult = await createTransaction({
          customerName: parseData.data.customerName,
          type: parseData.data.type || (parseData.intent === 'LOG_CREDIT' ? 'credit' : 'payment'),
          amount: parseData.data.amount,
          items: parseData.data.items,
          dueDate: parseData.data.dueDate,
          notes: 'Voice logged via KhataBol',
          preferredLanguage,
        });

        const readback =
          parseData.readbackMessage ||
          `Recorded ${parseData.data.amount} rupees for ${parseData.data.customerName}`;
        setFeedback(readback);
        speak(readback, preferredLanguage);

        if (commitResult.data?.transaction) {
          setActiveEntry({
            id: commitResult.data.transaction.id,
            customerName: commitResult.data.customer.name,
            amount: commitResult.data.transaction.amount,
            type: commitResult.data.transaction.type,
            items: commitResult.data.transaction.items,
            dueDate: commitResult.data.transaction.dueDate,
            customerId: commitResult.data.customer.id,
          });
        }
      } else if (parseData.intent === 'CORRECTION' && activeEntry) {
        // Fallback correction handled by parse
        const correctRes = await fetch('/api/voice/correct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: text,
            activeEntry,
          }),
        });

        if (correctRes.ok) {
          const resData: VoiceCorrectResponse = await correctRes.json();
          setAppliedCorrection(resData.appliedCorrection);
          setActiveEntry(resData.updatedEntry);
          await refreshLedger();
          setFeedback(resData.readbackMessage);
          speak(resData.readbackMessage, preferredLanguage);
        }
      } else {
        setFeedback(parseData.readbackMessage || 'Processed voice command.');
        speak(parseData.readbackMessage, preferredLanguage);
      }

      setInputVal('');
      resetTranscript();
    } catch (err: any) {
      console.error('Error processing voice phrase:', err);
      setFeedback(`Could not process: ${err.message || 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleChipClick = (phrase: string) => {
    setInputVal(phrase);
    handleProcessPhrase(phrase);
  };

  return (
    <div className="bg-obsidian-card border border-obsidian-border rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
      {/* Background neon ambient highlight */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-52 h-52 bg-neon-cyan/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Pulsing Neon Cyan Mic Button */}
        <div className="flex flex-col items-center flex-shrink-0">
          <button
            onClick={handleMicToggle}
            className={`w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center transition-all duration-300 relative ${
              isListening
                ? 'bg-rose-500 text-white shadow-[0_0_30px_rgba(244,63,94,0.6)] animate-pulse'
                : 'bg-obsidian-surface border-2 border-neon-cyan text-neon-cyan shadow-neon hover:shadow-neon-lg hover:scale-105 active:scale-95'
            }`}
            title={isListening ? 'Click to stop listening' : 'Click to speak or dictate'}
          >
            {isListening ? (
              <MicOff className="w-9 h-9 md:w-10 md:h-10 animate-bounce" />
            ) : (
              <Mic className="w-9 h-9 md:w-10 md:h-10 text-neon-cyan" />
            )}

            {isListening && (
              <span className="absolute inset-0 rounded-full border-2 border-rose-400 animate-ping opacity-75" />
            )}
          </button>
          <span className="mt-2 text-xs font-semibold tracking-wide text-slate-300">
            {isListening ? (
              <span className="text-rose-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                Listening...
              </span>
            ) : (
              'Tap Mic to Speak'
            )}
          </span>
        </div>

        {/* Live Input / Wispr Flow Dictation Box */}
        <div className="flex-1 w-full space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-neon-cyan" />
              Wispr Flow Dictation & Smart Voice Input
            </span>
            <div className="flex items-center gap-2">
              {activeEntry && (
                <span className="text-[11px] text-neon-cyan font-mono bg-neon-cyan/10 px-2 py-0.5 rounded border border-neon-cyan/20 truncate max-w-[200px]">
                  Active: {activeEntry.customerName} (₹{activeEntry.amount})
                </span>
              )}
              {!isSpeechSupported && (
                <span className="text-[11px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                  Type / Wispr Dictation Ready
                </span>
              )}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleProcessPhrase();
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={
                  isListening
                    ? 'Listening... speak clearly in English, Hindi, Tamil, or Malayalam...'
                    : 'Speak or type (e.g. "Ramesh took 2 kg sugar for 430 rupees due Friday")'
                }
                className="w-full bg-obsidian-surface border border-obsidian-border focus:border-neon-cyan rounded-xl px-4 py-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-cyan transition-all font-sans pr-10 shadow-inner"
              />
              {inputVal && (
                <button
                  type="button"
                  onClick={() => {
                    setInputVal('');
                    resetTranscript();
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs px-1"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!inputVal.trim() || isProcessing}
              className="h-12 px-5 rounded-xl bg-neon-cyan hover:bg-neon-cyanHover disabled:opacity-40 disabled:cursor-not-allowed text-obsidian font-bold text-sm flex items-center gap-2 shadow-neon-sm transition-all flex-shrink-0"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Submit</span>
            </button>
          </form>

          {/* Feedback & Audio Readback Status */}
          {feedback && (
            <div className="flex items-center justify-between text-xs bg-obsidian-surface border border-obsidian-border rounded-lg px-3 py-2 text-slate-200 animate-in fade-in duration-200">
              <span className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
                <span className="font-medium text-slate-300">{feedback}</span>
              </span>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {isSpeaking ? (
                  <button
                    onClick={stopTTS}
                    className="p-1 rounded hover:bg-obsidian-hover text-rose-400"
                    title="Stop Audio"
                  >
                    <VolumeX className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={replayTTS}
                    className="p-1 rounded hover:bg-obsidian-hover text-neon-cyan"
                    title="Replay Audio Readback"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                {isSpeaking && (
                  <span className="text-[10px] text-neon-cyan font-mono animate-pulse">
                    Speaking...
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Test Chips */}
      <div className="mt-5 pt-4 border-t border-obsidian-border/70">
        <div className="flex items-center gap-2 mb-2 text-xs text-slate-400 font-medium">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          <span>One-Click Test Phrases (Evaluate NLP & Voice Intent):</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {TEST_CHIPS.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleChipClick(chip.phrase)}
              disabled={isProcessing}
              className="text-xs px-3 py-1.5 rounded-lg bg-obsidian-surface hover:bg-obsidian-hover border border-obsidian-border hover:border-neon-cyan/40 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 group active:scale-95"
            >
              <span className="text-neon-cyan text-[10px] group-hover:scale-110 transition-transform">
                ▶
              </span>
              <span className="font-semibold text-slate-200">{chip.label}:</span>
              <span className="text-slate-400 italic truncate max-w-[220px] sm:max-w-xs">
                "{chip.phrase}"
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
