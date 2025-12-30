
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, X, RefreshCw, Check, AlertCircle } from 'lucide-react';

interface CameraModalProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isMounted = useRef(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const stopCamera = useCallback(() => {
    if (videoRef.current) {
      // Clear video source first
      videoRef.current.srcObject = null;
      videoRef.current.onloadedmetadata = null;
      videoRef.current.onerror = null;
    }

    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      tracks.forEach(track => {
        track.stop();
        track.enabled = false;
        console.debug(`Track ${track.label} stopped and disabled`);
      });
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (!isMounted.current) return;

    setIsInitializing(true);
    setError(null);
    
    // Crucial: stop any existing camera and wait for hardware release
    stopCamera();
    
    // Longer delay (250ms) helps mobile hardware recover from rapid switching
    await new Promise(resolve => setTimeout(resolve, 250));

    if (!isMounted.current) return;

    // Constraints list - ordered from most specific to most compatible
    const constraintOptions: MediaStreamConstraints[] = [
      { 
        video: { 
          facingMode: 'environment', 
          width: { ideal: 1920 }, 
          height: { ideal: 1080 } 
        }, 
        audio: false 
      },
      { 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 }, 
          height: { ideal: 720 } 
        }, 
        audio: false 
      },
      { 
        video: true, 
        audio: false 
      }
    ];

    let lastError: any = null;

    for (const constraints of constraintOptions) {
      try {
        if (!isMounted.current) break;
        
        console.debug("Attempting camera with constraints:", constraints);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("MediaDevices API not supported.");
        }

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        
        // Double check unmount status
        if (!isMounted.current || !videoRef.current) {
          mediaStream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = mediaStream;
        videoRef.current.srcObject = mediaStream;
        
        // Wait for metadata to ensure playback is ready
        await new Promise((resolve, reject) => {
          if (!videoRef.current) return reject();
          videoRef.current.onloadedmetadata = () => resolve(true);
          videoRef.current.onerror = (e) => reject(e);
          setTimeout(() => reject(new Error("Timeout waiting for metadata")), 4000);
        });

        if (!isMounted.current) throw new Error("Unmounted during play");
        
        await videoRef.current.play();
        setIsInitializing(false);
        return;
      } catch (err: any) {
        lastError = err;
        console.warn("Constraint attempt failed:", constraints, err);
        // On NotReadableError, we might want to wait a bit longer between attempts
        if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          await new Promise(r => setTimeout(r, 200));
        }
        continue;
      }
    }

    if (!isMounted.current) return;

    setIsInitializing(false);
    if (lastError?.name === 'NotAllowedError' || lastError?.name === 'PermissionDeniedError') {
      setError("Camera permission denied. Please allow camera access in your browser settings.");
    } else if (lastError?.name === 'NotReadableError' || lastError?.name === 'TrackStartError') {
      setError("Camera hardware is currently busy or locked. Try closing other tabs/apps that might use the camera.");
    } else if (lastError?.name === 'NotFoundError' || lastError?.name === 'DevicesNotFoundError') {
      setError("No camera device was detected on this device.");
    } else {
      setError(`Hardware error: ${lastError?.message || "Failed to start camera"}`);
    }
  }, [stopCamera]);

  useEffect(() => {
    isMounted.current = true;
    startCamera();
    return () => {
      isMounted.current = false;
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      const width = video.videoWidth || video.clientWidth;
      const height = video.videoHeight || video.clientHeight;
      
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl bg-[#0c0f14] rounded-[2rem] overflow-hidden shadow-2xl border border-white/5 flex flex-col aspect-[4/3]">
        
        {/* Header HUD */}
        <div className="flex justify-between items-center p-6 text-white z-20 absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center border border-cyan-500/40">
              <Camera className="w-4 h-4 text-cyan-400" />
            </div>
            <h3 className="font-space font-bold text-sm uppercase tracking-widest text-white">Visual Capture Engine</h3>
          </div>
          <button 
            onClick={() => {
              stopCamera();
              onClose();
            }} 
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all active:scale-95 border border-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewport */}
        <div className="flex-grow flex items-center justify-center relative overflow-hidden bg-black scan-line">
          {isInitializing && !error && (
            <div className="text-center flex flex-col items-center gap-6 z-10">
              <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin shadow-[0_0_15px_rgba(6,182,212,0.3)]"></div>
              <p className="text-cyan-400 font-mono text-[10px] font-bold uppercase tracking-[0.3em] animate-pulse">Syncing Sensors...</p>
            </div>
          )}

          {error ? (
            <div className="text-center p-10 max-w-sm z-10">
              <div className="bg-rose-500/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
                <AlertCircle className="w-10 h-10 text-rose-500" />
              </div>
              <p className="text-white font-space font-bold text-lg mb-2 uppercase tracking-tight">Stream Error</p>
              <p className="text-slate-500 text-xs font-medium mb-8 leading-relaxed font-mono">{error}</p>
              <button 
                onClick={startCamera} 
                className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-slate-100 transition-all shadow-lg active:scale-95 uppercase text-xs tracking-widest"
              >
                Reset Camera
              </button>
            </div>
          ) : capturedImage ? (
            <img 
              src={capturedImage} 
              alt="Captured Frame" 
              className="w-full h-full object-contain animate-in zoom-in-95 duration-500" 
            />
          ) : (
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              className={`w-full h-full object-cover transition-opacity duration-700 ${isInitializing ? 'opacity-0' : 'opacity-100'}`}
            />
          )}
          <canvas ref={canvasRef} className="hidden" />

          {!capturedImage && !error && !isInitializing && (
             <div className="absolute inset-0 pointer-events-none border-[30px] border-black/20">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-cyan-500/30 rounded-[2rem]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-px bg-cyan-400 shadow-[0_0_8px_cyan]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-8 bg-cyan-400 shadow-[0_0_8px_cyan]"></div>
                
                <div className="absolute top-8 left-8 w-8 h-8 border-t-2 border-l-2 border-cyan-400 rounded-tl-lg"></div>
                <div className="absolute top-8 right-8 w-8 h-8 border-t-2 border-r-2 border-cyan-400 rounded-tr-lg"></div>
                <div className="absolute bottom-8 left-8 w-8 h-8 border-b-2 border-l-2 border-cyan-400 rounded-bl-lg"></div>
                <div className="absolute bottom-8 right-8 w-8 h-8 border-b-2 border-r-2 border-cyan-400 rounded-br-lg"></div>
             </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="p-8 flex justify-center items-center gap-12 bg-[#0c0f14] border-t border-white/5">
          {!error && !capturedImage ? (
            <button 
              onClick={takePhoto}
              disabled={isInitializing}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                isInitializing ? 'opacity-30 cursor-not-allowed scale-90' : 'hover:scale-105 active:scale-90'
              }`}
            >
              <div className="absolute inset-0 bg-cyan-500/20 rounded-full animate-ping opacity-10"></div>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.4)]">
                <div className="w-14 h-14 border border-slate-900 rounded-full flex items-center justify-center">
                  <div className="w-11 h-11 bg-slate-900 rounded-full flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            </button>
          ) : capturedImage ? (
            <>
              <button 
                onClick={handleRetake}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 rounded-2xl border border-white/10 flex items-center justify-center group-hover:bg-white/5 transition-all active:scale-90 group-hover:border-white/20">
                  <RefreshCw className="w-6 h-6 text-slate-400 group-hover:text-white" />
                </div>
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-slate-500 group-hover:text-white transition-colors">Retake</span>
              </button>
              <button 
                onClick={handleConfirm}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 rounded-2xl bg-cyan-500 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.3)] group-hover:bg-cyan-400 transition-all active:scale-90">
                  <Check className="w-7 h-7 text-black" />
                </div>
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-cyan-500 group-hover:text-cyan-300 transition-colors">Analyze</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
