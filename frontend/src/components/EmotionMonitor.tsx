"use client";

import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { EmotionEngine, EmotionResult } from '@/lib/emotion-engine';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Brain, AlertCircle, Eye, Sparkles } from 'lucide-react';
import { FaceExpressionsLike } from '@/lib/emotion-engine';

interface EmotionMonitorProps {
  onEmotionUpdate: (emotions: EmotionResult) => void;
  onFacePresenceChange?: (detected: boolean) => void;
  showPreview?: boolean;
  showOverlay?: boolean;
}

const EmotionMonitor: React.FC<EmotionMonitorProps> = ({
  onEmotionUpdate,
  onFacePresenceChange,
  showPreview = true,
  showOverlay = true
}) => {
  const webcamRef = useRef<Webcam>(null);
  const [emotions, setEmotions] = useState<EmotionResult | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);
  const requestRef = useRef<number>(0);
  const lastFaceStatusRef = useRef<boolean | null>(null);
  
  // Model settings
  const [highPrecision, setHighPrecision] = useState(false);
  const highPrecisionRef = useRef(false);
  const ssdOptionsRef = useRef<any>(null);
  const tinyOptionsRef = useRef<any>(null);

  // Calibration settings
  const [baseline, setBaseline] = useState<FaceExpressionsLike | null>(null);
  const baselineRef = useRef<FaceExpressionsLike | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const isCalibratingRef = useRef(false);
  const [calibrationCountdown, setCalibrationCountdown] = useState(0);
  const calibrationBufferRef = useRef<FaceExpressionsLike[]>([]);

  const lastEmotionEmitRef = useRef<number>(0);
  const smoothedExpressionsRef = useRef<FaceExpressionsLike | null>(null);

  useEffect(() => {
    highPrecisionRef.current = highPrecision;
  }, [highPrecision]);

  const startCalibration = () => {
    if (isCalibrating || !isReady) return;
    setIsCalibrating(true);
    isCalibratingRef.current = true;
    calibrationBufferRef.current = [];
    setCalibrationCountdown(3);

    let timeLeft = 3;
    const interval = setInterval(() => {
      timeLeft -= 1;
      setCalibrationCountdown(timeLeft);
      if (timeLeft <= 0) {
        clearInterval(interval);
        finishCalibration();
      }
    }, 1000);
  };

  const finishCalibration = () => {
    isCalibratingRef.current = false;
    setIsCalibrating(false);
    const buffer = calibrationBufferRef.current;
    if (buffer.length === 0) return;

    const sum = buffer.reduce((acc, curr) => ({
      neutral: acc.neutral + curr.neutral,
      happy: acc.happy + curr.happy,
      sad: acc.sad + curr.sad,
      angry: acc.angry + curr.angry,
      fearful: acc.fearful + curr.fearful,
      disgusted: acc.disgusted + curr.disgusted,
      surprised: acc.surprised + curr.surprised,
    }), { neutral: 0, happy: 0, sad: 0, angry: 0, fearful: 0, disgusted: 0, surprised: 0 });

    const count = buffer.length;
    const average = {
      neutral: sum.neutral / count,
      happy: sum.happy / count,
      sad: sum.sad / count,
      angry: sum.angry / count,
      fearful: sum.fearful / count,
      disgusted: sum.disgusted / count,
      surprised: sum.surprised / count,
    };

    setBaseline(average);
    baselineRef.current = average;
  };

  useEffect(() => {
    let active = true;

    const hasValidFrame = (video: HTMLVideoElement) => {
      const dims = [video.videoWidth, video.videoHeight, video.clientWidth, video.clientHeight];
      if (video.readyState < 2 || video.paused || video.ended) return false;
      return dims.every((v) => Number.isFinite(v) && v > 0);
    };

    const hasValidDetectionBox = (det: any) => {
      const box = det?.box;
      if (!box) return false;
      return [box.x, box.y, box.width, box.height].every((v) => Number.isFinite(v));
    };

    const normalizeExpressions = (raw: any): FaceExpressionsLike => {
      return {
        neutral: Number(raw?.neutral || 0),
        happy: Number(raw?.happy || 0),
        sad: Number(raw?.sad || 0),
        angry: Number(raw?.angry || 0),
        fearful: Number(raw?.fearful || 0),
        disgusted: Number(raw?.disgusted || 0),
        surprised: Number(raw?.surprised || 0)
      };
    };

    const smoothExpressions = (next: FaceExpressionsLike): FaceExpressionsLike => {
      const prev = smoothedExpressionsRef.current;
      if (!prev) {
        smoothedExpressionsRef.current = next;
        return next;
      }

      const alpha = 0.35;
      const smoothed: FaceExpressionsLike = {
        neutral: prev.neutral * (1 - alpha) + next.neutral * alpha,
        happy: prev.happy * (1 - alpha) + next.happy * alpha,
        sad: prev.sad * (1 - alpha) + next.sad * alpha,
        angry: prev.angry * (1 - alpha) + next.angry * alpha,
        fearful: prev.fearful * (1 - alpha) + next.fearful * alpha,
        disgusted: prev.disgusted * (1 - alpha) + next.disgusted * alpha,
        surprised: prev.surprised * (1 - alpha) + next.surprised * alpha
      };

      smoothedExpressionsRef.current = smoothed;
      return smoothed;
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const message = String(event.reason?.message || event.reason || "");
      if (message.includes("Box.constructor - expected box")) {
        event.preventDefault();
        if (lastFaceStatusRef.current !== false) {
          lastFaceStatusRef.current = false;
          onFacePresenceChange?.(false);
        }
      }
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    const loadModels = async () => {
      try {
        const faceapi = await import('@vladmandic/face-api');
        
        // Define detector options
        tinyOptionsRef.current = new faceapi.TinyFaceDetectorOptions({
          inputSize: 224,
          scoreThreshold: 0.5
        });
        ssdOptionsRef.current = new faceapi.SsdMobilenetv1Options({
          minConfidence: 0.45
        });

        const MODEL_URL = 'https://vladmandic.github.io/face-api/model/';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);

        const scheduleNextFrame = () => {
          requestRef.current = requestAnimationFrame(() => {
            void runFrame();
          });
        };

        const runFrame = async () => {
          if (!active) return;
          try {
            if (document.hidden) return;

            if (webcamRef.current?.video) {
              const video = webcamRef.current.video;
              if (!hasValidFrame(video)) {
                if (lastFaceStatusRef.current !== false) {
                  lastFaceStatusRef.current = false;
                  onFacePresenceChange?.(false);
                }
                return;
              }

              // Use standard or high precision detector options
              const detectorOptions = highPrecisionRef.current 
                ? ssdOptionsRef.current 
                : tinyOptionsRef.current;

              const detection = await faceapi.detectSingleFace(video, detectorOptions);
              const hasFace = hasValidDetectionBox(detection);

              if (lastFaceStatusRef.current !== hasFace) {
                lastFaceStatusRef.current = hasFace;
                onFacePresenceChange?.(hasFace);
              }

              if (hasFace) {
                const now = Date.now();
                if (now - lastEmotionEmitRef.current < 300) return;
                lastEmotionEmitRef.current = now;

                const expressionResult = await faceapi.recognizeFaceExpressions(video);
                const rawExpressions = Array.isArray(expressionResult)
                  ? expressionResult[0]
                  : expressionResult;
                if (!rawExpressions) return;

                const expressions = smoothExpressions(normalizeExpressions(rawExpressions));
                
                // Collect expression for calibration if active
                if (isCalibratingRef.current) {
                  calibrationBufferRef.current.push(expressions);
                }

                const classified = EmotionEngine.classifyFromExpressions(expressions, baselineRef.current || undefined);
                setEmotions(classified);
                onEmotionUpdate(classified);
              }
            }
          } catch (detectErr) {
            if (lastFaceStatusRef.current !== false) {
              lastFaceStatusRef.current = false;
              onFacePresenceChange?.(false);
            }
          } finally {
            if (active) scheduleNextFrame();
          }
        };

        scheduleNextFrame();
      } catch (err) {
        console.error("Presence Awareness Error:", err);
      }
    };

    loadModels();

    return () => {
      active = false;
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [onEmotionUpdate, onFacePresenceChange]);

  const handleUserMedia = () => {
    setIsReady(true);
    setHasError(null);
  };
  const handleUserMediaError = (err: any) => {
    setHasError(err.name === 'NotReadableError' ? 'Another eye is using the camera' : 'Presence awareness denied');
  };

  return (
    <div className="relative group overflow-hidden rounded-[56px] bg-warm-950 ink-border shadow-3xl min-h-[250px] h-full flex flex-col noise-bg">
      <div className="absolute top-6 left-6 z-20 flex items-center gap-3 bg-warm-900/60 backdrop-blur-xl px-4 py-2 rounded-full border border-warm-100/5 shadow-xl">
        <div className={`w-2 h-2 rounded-full ${isReady ? 'bg-accent shadow-[0_0_15px_rgba(230,126,95,0.6)]' : 'bg-rose-500'} animate-pulse`} />
        <span className="text-[9px] font-syne font-bold text-warm-100/90 tracking-[0.2em] uppercase">Soul Awareness</span>
      </div>

      {/* Model Selection and Calibration Panel */}
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        <button
          type="button"
          onClick={() => setHighPrecision(prev => !prev)}
          className={`px-3 py-1.5 rounded-full text-[8px] font-syne font-bold uppercase tracking-wider transition-all backdrop-blur-xl border ${
            highPrecision 
              ? 'bg-accent border-accent text-warm-950 shadow-lg scale-105' 
              : 'bg-warm-900/60 border-warm-100/5 text-warm-100/60 hover:text-warm-100'
          }`}
        >
          {highPrecision ? "★ SSD" : "★ Tiny"}
        </button>
        <button
          type="button"
          onClick={startCalibration}
          disabled={isCalibrating || !isReady}
          className={`px-3 py-1.5 rounded-full text-[8px] font-syne font-bold uppercase tracking-wider transition-all backdrop-blur-xl border ${
            isCalibrating
              ? 'bg-amber-500 border-amber-500 text-warm-950 animate-pulse'
              : baseline
              ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30'
              : 'bg-warm-900/60 border-warm-100/5 text-warm-100/60 hover:text-warm-100'
          }`}
        >
          {isCalibrating ? `Cal (${calibrationCountdown}s)` : baseline ? "✓ Cal" : "⊙ Cal"}
        </button>
      </div>

      <div 
        className={`${showPreview ? 'block' : 'hidden'} relative w-full overflow-hidden flex-1 bg-warm-950`}
        style={{ height: '100%' }}
      >
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          onUserMedia={handleUserMedia}
          onUserMediaError={handleUserMediaError}
          className="w-full h-full object-cover scale-x-[-1] opacity-60"
          style={{ height: '100%', width: '100%', objectFit: 'cover' }}
          videoConstraints={{ facingMode: "user" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-warm-950/20 via-transparent to-warm-950/80" />
        
        {/* Calibration instructions overlay */}
        {isCalibrating && (
          <div className="absolute inset-0 bg-warm-950/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-8 text-center">
            <Sparkles className="w-10 h-10 text-amber-400 animate-spin mb-4" />
            <p className="text-warm-100 font-serif italic text-lg leading-relaxed mb-2">Hold still & maintain a neutral expression...</p>
            <div className="w-48 h-1 bg-warm-900 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 3, ease: 'linear' }}
                className="h-full bg-amber-400"
              />
            </div>
          </div>
        )}
      </div>

      {(!isReady || hasError) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-warm-950/90 backdrop-blur-md p-12 text-center">
          {hasError ? (
            <div className="space-y-6">
              <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto border border-rose-500/20">
                <AlertCircle className="w-10 h-10 text-rose-500" />
              </div>
              <div className="space-y-2">
                <h4 className="text-warm-100 font-serif font-bold italic text-lg tracking-tight">Awareness Obscured</h4>
                <p className="text-warm-100/40 text-sm font-serif italic leading-relaxed">{hasError}</p>
              </div>
              <button 
                type="button"
                onClick={() => window.location.reload()}
                className="px-10 py-4 bg-warm-900 hover:bg-warm-800 text-warm-100 rounded-full text-[10px] font-syne font-bold uppercase tracking-widest transition-all border border-warm-100/5 shadow-xl"
              >
                Reconnect Presence
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="w-24 h-24 bg-accent rounded-full absolute -inset-2 blur-3xl opacity-20"
                />
                <Eye className="w-16 h-16 text-accent/30 mx-auto" />
              </div>
              <p className="text-warm-100/30 text-[10px] font-syne font-bold uppercase tracking-[0.4em] mt-4 animate-pulse">Awakening Vision...</p>
            </div>
          )}
        </div>
      )}

      {/* Real-time Presence Intensity Overlay */}
      <AnimatePresence>
        {showOverlay && emotions && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-0 left-0 right-0 z-10 p-10 pointer-events-none"
          >
            <div className="space-y-6 bg-warm-900/80 backdrop-blur-xl p-8 rounded-[40px] ink-border shadow-2xl">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] font-syne font-bold text-accent uppercase tracking-[0.3em] leading-none">Primary State</p>
                  <h4 className="text-3xl font-serif font-bold text-warm-100 tracking-tight italic">{EmotionEngine.getPrimaryEmotion(emotions)}</h4>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-syne font-bold text-warm-100/20 uppercase tracking-[0.3em] leading-none mb-2">Clarity</p>
                  <span className="text-xl font-serif font-bold text-accent italic">{(Math.max(...Object.values(emotions).filter(v => typeof v === 'number')) * 100).toFixed(0)}%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {Object.entries(emotions).filter(([k]) => ['confusion', 'frustration', 'boredom', 'engagement'].includes(k)).map(([key, val]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-syne font-bold uppercase tracking-widest text-warm-100/30">
                      <span>{key}</span>
                      <span className="text-warm-100/60">{(val * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1 bg-warm-950 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${val * 100}%` }}
                        className={`h-full ${val > 0.5 ? 'bg-accent' : 'bg-accent/30'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmotionMonitor;
