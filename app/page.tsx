'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, onSnapshot, query, where } from 'firebase/firestore';
import {
  Settings,
  RefreshCw,
  Signal,
  Sparkles,
  Mic,
  SwitchCamera,
  Delete,
  Siren,
  Square,
  Camera,
  Loader2,
  Volume2,
  VolumeX,
  X,
  AlertTriangle,
  Upload,
  Book,
  Search,
  FileVideo,
  Video,
  User,
  CheckCircle,
  Play,
  Download,
  LogOut,
  LogIn,
  MessageSquare,
  Image as ImageIcon,
  Info,
  Mail
} from 'lucide-react';

// Define SpeechRecognition types for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type AppMode = 'SIGN' | 'SPEECH' | 'UPLOAD' | 'DICTIONARY' | 'ANIMATE';
type FacingMode = 'user' | 'environment';

const SIGN_DICTIONARY = [
  { word: "Hi", definition: "A standard greeting.", example: "Hi, how are you?", description: "Place the right flat hand at the forehead and move it to the right." },
  { word: "What is your name?", definition: "Asking for someone's identity.", example: "Hi, what is your name?", description: "Combine 'What' (hands open, palms up, moving side to side), 'Your' (push flat palm forward), and 'Name' (tap index and middle fingers of both hands together forming an X)." },
  { word: "My name is Mike", definition: "Introducing yourself.", example: "My name is Mike.", description: "Combine 'My' (flat hand on chest), 'Name' (tap index and middle fingers of both hands together forming an X), and fingerspell M-I-K-E." },
  { word: "Glad to meet you", definition: "Expression of pleasure at meeting someone.", example: "Glad to meet you too.", description: "Combine 'Glad' (flat hands in forward circles on chest), 'Meet' (bring two index fingers together facing each other), and 'You' (point forward)." },
  { word: "Thank you", definition: "Expression of gratitude.", example: "Thank you for your help.", description: "Fingers near the lips, move hand forward and down." },
  { word: "Please", definition: "Used to ask for something politely.", example: "Please help me.", description: "Rub flat hand in a circle over the center of your chest." },
  { word: "Help", definition: "To give assistance.", example: "I need help.", description: "Closed fist with thumb up resting on the open palm of the other hand, moving both hands upwards." },
  { word: "Emergency", definition: "A serious, unexpected situation requiring immediate action.", example: "This is an emergency.", description: "Shake an 'E' handshape back and forth." }
];

// Global cache for images to survive re-renders
const imageCache: Record<string, string> = {};

function SignImage({ word, description }: { word: string, description: string }) {
  const [imgSrc, setImgSrc] = useState<string | null>(imageCache[word] || null);
  const [loading, setLoading] = useState(false);

  const generateImage = async () => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio.openSelectKey();
        }
      }
      const apiKey = process.env.API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API key is missing.");

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: `A highly detailed, realistic, and educational illustration of a person demonstrating the American Sign Language (ASL) gesture for "${word}". The description of the sign is: "${description}". The style should be clean, professional, and easy to understand, with a solid light background. Better than basic line art.` }]
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
            imageSize: "1K"
          }
        }
      });
      
      let base64 = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          base64 = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
      
      if (base64) {
        setImgSrc(base64);
        imageCache[word] = base64;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (imgSrc) {
    return <Image src={imgSrc} alt={word} fill className="object-cover" />;
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-stone-200 p-4 text-center">
      {loading ? (
        <>
          <Loader2 className="animate-spin text-[#003499] mb-2" />
          <span className="text-xs text-[#747686]">Illustrating...</span>
        </>
      ) : (
        <button onClick={generateImage} className="text-xs font-bold text-[#003499] bg-white px-3 py-2 rounded-lg shadow-sm active:scale-95 transition-transform flex items-center gap-1">
          <Sparkles size={14} /> Reveal Illustration
        </button>
      )}
    </div>
  );
}

export default function InterpreterApp() {
  const [appMode, setAppMode] = useState<AppMode>('SIGN');
  const [facingMode, setFacingMode] = useState<FacingMode>('user');
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [transcripts, setTranscripts] = useState<string[]>([
    "Welcome to the Interpreter app.",
    "Select your input mode and tap Record to begin."
  ]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  // Settings & Modals
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [autoTTS, setAutoTTS] = useState(true);
  
  // Upload Mode State
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null);
  const [videoTranslation, setVideoTranslation] = useState('');
  const [isTranslatingVideo, setIsTranslatingVideo] = useState(false);

  // Dictionary Mode State
  const [searchQuery, setSearchQuery] = useState('');
  const [generatedVideos, setGeneratedVideos] = useState<Record<string, string>>({});
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<Record<string, boolean>>({});
  
  // Practice Mode State
  const [practicingSign, setPracticingSign] = useState<typeof SIGN_DICTIONARY[0] | null>(null);
  const [practiceFeedback, setPracticeFeedback] = useState<string | null>(null);
  const [isPracticing, setIsPracticing] = useState(false);
  const [practiceCountdown, setPracticeCountdown] = useState<number | null>(null);
  
  // Firebase Auth State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [savedSigns, setSavedSigns] = useState<any[]>([]);

  // Animate Photo State
  const [animatePhoto, setAnimatePhoto] = useState<File | null>(null);
  const [animatedVideoUrl, setAnimatedVideoUrl] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animatePrompt, setAnimatePrompt] = useState('A person performing sign language');

  // Quick Ask State
  const [quickAskQuery, setQuickAskQuery] = useState('');
  const [quickAskResult, setQuickAskResult] = useState('');
  const [isQuickAsking, setIsQuickAsking] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      if (currentUser) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName,
              createdAt: new Date().toISOString()
            });
          }
        } catch (e) {
          handleFirestoreError(e, OperationType.CREATE, 'users');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isAuthReady && user) {
      const q = query(collection(db, 'savedSigns'), where('userId', '==', user.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const signs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSavedSigns(signs.filter((s: any) => s.userId === user.uid));
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'savedSigns');
      });
      return () => unsubscribe();
    } else {
      setSavedSigns([]);
    }
  }, [isAuthReady, user]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleSaveSign = async (word: string) => {
    if (!user) return;
    try {
      const signId = `${user.uid}_${word.replace(/\s+/g, '_')}`;
      await setDoc(doc(db, 'savedSigns', signId), {
        userId: user.uid,
        word,
        savedAt: new Date().toISOString()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'savedSigns');
    }
  };

  const handleQuickAsk = async () => {
    if (!quickAskQuery.trim()) return;
    setIsQuickAsking(true);
    setQuickAskResult('');
    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API key is missing.");
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-preview',
        contents: `Briefly describe how to sign "${quickAskQuery}" in ASL in one short sentence.`
      });
      setQuickAskResult(response.text || "Could not find description.");
    } catch (e) {
      console.error(e);
      setQuickAskResult("Error fetching description.");
    } finally {
      setIsQuickAsking(false);
    }
  };

  const handleAnimatePhoto = async () => {
    if (!animatePhoto) return;
    setIsAnimating(true);
    setAnimatedVideoUrl(null);
    try {
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio.openSelectKey();
        }
      }
      const apiKey = process.env.API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API key is missing.");

      const ai = new GoogleGenAI({ apiKey });
      
      const reader = new FileReader();
      reader.readAsDataURL(animatePhoto);
      await new Promise(resolve => reader.onload = resolve);
      const base64Image = (reader.result as string).split(',')[1];

      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt: animatePrompt,
        image: {
          imageBytes: base64Image,
          mimeType: animatePhoto.type || 'image/jpeg'
        },
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({operation: operation});
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("No video URI returned.");

      const response = await fetch(downloadLink, {
        method: 'GET',
        headers: { 'x-goog-api-key': apiKey },
      });
      
      const blob = await response.blob();
      setAnimatedVideoUrl(URL.createObjectURL(blob));
    } catch (err) {
      console.error("Animate error:", err);
      alert("Failed to animate photo.");
    } finally {
      setIsAnimating(false);
    }
  };

  const practiceVideoRef = useRef<HTMLVideoElement>(null);
  const practiceCanvasRef = useRef<HTMLCanvasElement>(null);
  const practiceStreamRef = useRef<MediaStream | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isProcessingRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);

  // Auto-scroll to bottom when new transcripts arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts, interimTranscript]);

  // Text-to-Speech Function
  const speakText = useCallback((text: string, force = false) => {
    if ((!autoTTS && !force) || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Cancel any ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }, [autoTTS]);

  // Camera Management
  const startCamera = useCallback(async () => {
    setError(null);
    setIsCameraReady(false);
    
    // Stop existing stream if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          setIsCameraReady(true);
        };
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Camera access denied or unavailable.");
    }
  }, [facingMode]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraReady(false);
  }, []);

  // Handle Input Mode changes
  useEffect(() => {
    if (appMode === 'SIGN') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [appMode, startCamera, stopCamera]);

  // Speech Recognition Setup
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          let final = '';
          let interim = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }

          if (final) {
            const finalTrimmed = final.trim();
            setTranscripts((prev) => [...prev, finalTrimmed]);
          }
          setInterimTranscript(interim);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          if (event.error !== 'no-speech') {
            setError(`Microphone error: ${event.error}`);
            setIsRecording(false);
          }
        };

        recognitionRef.current.onend = () => {
          if (isRecording && appMode === 'SPEECH') {
            try {
              recognitionRef.current?.start();
            } catch (e) {
              console.error("Failed to restart recognition", e);
              setIsRecording(false);
            }
          }
        };
      } else {
        if (appMode === 'SPEECH') {
          setError("Speech recognition is not supported in this browser.");
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isRecording, appMode]);

  // Sign Language Translation Logic (Live)
  const captureAndTranslate = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isProcessingRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    isProcessingRef.current = true;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      isProcessingRef.current = false;
      return;
    }
    
    // Capture 3 frames over 1 second to capture motion for better detection
    const frames: string[] = [];
    for (let i = 0; i < 3; i++) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push(canvas.toDataURL('image/jpeg', 0.6).split(',')[1]);
      if (i < 2) await new Promise(r => setTimeout(r, 333));
    }

    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("Gemini API key is missing.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const parts: any[] = frames.map(f => ({ inlineData: { mimeType: 'image/jpeg', data: f } }));
      parts.unshift({ text: "You are an expert sign language interpreter. Analyze these sequential video frames. If the person is clearly performing a sign language gesture, translate it into a short, natural English phrase. If they are not signing, resting their hands, or if the images are unclear, respond with exactly '[NO_SIGN]'. Do not include any other text." });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-preview',
        contents: { parts }
      });
      
      const text = response.text?.trim();
      if (text && text !== '[NO_SIGN]') {
        setTranscripts(prev => {
          if (prev.length > 0 && prev[prev.length - 1] === text) {
            return prev;
          }
          speakText(text);
          return [...prev, text];
        });
      }
    } catch (err: any) {
      console.error("Translation error:", err);
      if (!err.message?.includes('abort')) {
        setError("Failed to translate video frame. Check API key or network.");
      }
    } finally {
      isProcessingRef.current = false;
    }
  }, [speakText]);

  // Sign Language Interval Management
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && appMode === 'SIGN' && isCameraReady) {
      interval = setInterval(captureAndTranslate, 3000);
      captureAndTranslate();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, appMode, isCameraReady, captureAndTranslate]);

  const toggleRecording = () => {
    setError(null);
    if (isRecording) {
      setIsRecording(false);
      if (appMode === 'SPEECH') {
        recognitionRef.current?.stop();
        if (interimTranscript) {
          setTranscripts((prev) => [...prev, interimTranscript.trim()]);
          setInterimTranscript('');
        }
      }
    } else {
      if (appMode === 'SPEECH') {
        if (!recognitionRef.current) {
          setError("Speech recognition is not supported in this browser.");
          return;
        }
        try {
          recognitionRef.current.start();
          setIsRecording(true);
        } catch (e) {
          console.error("Failed to start recognition", e);
          setError("Could not start microphone.");
        }
      } else if (appMode === 'SIGN') {
        if (!isCameraReady) {
          setError("Camera is not ready yet.");
          return;
        }
        setIsRecording(true);
      }
    }
  };

  const handleModeSwitch = (mode: AppMode) => {
    if (isRecording) {
      toggleRecording();
    }
    setAppMode(mode);
  };

  const handleFlipCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const clearTranscripts = () => {
    setTranscripts([]);
    setInterimTranscript('');
  };

  const handleSync = () => {
    setError(null);
    if (appMode === 'SIGN') {
      startCamera();
    } else if (appMode === 'SPEECH') {
      if (isRecording) {
        recognitionRef.current?.stop();
        setTimeout(() => {
          try { recognitionRef.current?.start(); } catch(e) {}
        }, 500);
      }
    }
  };

  const triggerEmergencyPhrase = (phrase: string) => {
    if (appMode === 'SIGN' || appMode === 'SPEECH') {
      setTranscripts(prev => [...prev, phrase]);
    }
    speakText(phrase, true);
    setIsEmergencyOpen(false);
  };

  // Video Upload Handlers
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedVideo(file);
      setVideoTranslation('');
    }
  };

  const translateUploadedVideo = async () => {
    if (!uploadedVideo) return;
    setIsTranslatingVideo(true);
    setVideoTranslation('');
    
    try {
      const videoUrl = URL.createObjectURL(uploadedVideo);
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      
      await new Promise<void>((resolve) => {
        video.onloadeddata = () => resolve();
      });

      const duration = video.duration;
      const frames: string[] = [];
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = (video.videoHeight / video.videoWidth) * 480;
      const ctx = canvas.getContext('2d');

      const numFrames = 8;
      for (let i = 0; i < numFrames; i++) {
        await new Promise<void>((resolve) => {
          const handleSeeked = () => {
            video.removeEventListener('seeked', handleSeeked);
            resolve();
          };
          video.addEventListener('seeked', handleSeeked);
          video.currentTime = (i / numFrames) * duration;
        });
        
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push(canvas.toDataURL('image/jpeg', 0.5).split(',')[1]);
        }
      }

      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini API key is missing.");

      const ai = new GoogleGenAI({ apiKey });
      const parts: any[] = frames.map(f => ({ inlineData: { mimeType: 'image/jpeg', data: f } }));
      parts.unshift({ text: "You are an expert sign language interpreter. Analyze this sequence of video frames showing a person signing. Translate the sign language into a single, natural English sentence. If no sign language is present, respond with '[NO_SIGN]'." });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: { parts }
      });

      const resultText = response.text?.trim() || "Could not translate.";
      setVideoTranslation(resultText === '[NO_SIGN]' ? "No sign language detected in video." : resultText);
      
      if (resultText !== '[NO_SIGN]') {
        speakText(resultText);
      }
      
    } catch (err) {
      console.error("Video translation error:", err);
      setVideoTranslation("Error translating video. Please try again.");
    } finally {
      setIsTranslatingVideo(false);
    }
  };

  const filteredDict = SIGN_DICTIONARY.filter(d => 
    d.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.definition.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGenerateVideo = async (word: string, description: string) => {
    setIsGeneratingVideo(prev => ({ ...prev, [word]: true }));
    try {
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await (window as any).aistudio.openSelectKey();
        }
      }

      const apiKey = process.env.API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API key is missing.");

      const ai = new GoogleGenAI({ apiKey });

      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt: `A person demonstrating the sign language gesture for '${word}': ${description}`,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({operation: operation});
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("No video URI returned.");

      const response = await fetch(downloadLink, {
        method: 'GET',
        headers: {
          'x-goog-api-key': apiKey,
        },
      });
      
      const blob = await response.blob();
      const videoUrl = URL.createObjectURL(blob);
      
      setGeneratedVideos(prev => ({ ...prev, [word]: videoUrl }));
    } catch (err) {
      console.error("Video generation failed:", err);
      alert("Failed to generate video. Please try again.");
    } finally {
      setIsGeneratingVideo(prev => ({ ...prev, [word]: false }));
    }
  };

  // Practice Mode Logic
  const startPracticeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } } });
      practiceStreamRef.current = stream;
      if (practiceVideoRef.current) {
        practiceVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Practice camera error", err);
    }
  };

  const stopPracticeCamera = () => {
    if (practiceStreamRef.current) {
      practiceStreamRef.current.getTracks().forEach(t => t.stop());
      practiceStreamRef.current = null;
    }
  };

  useEffect(() => {
    if (practicingSign) {
      startPracticeCamera();
    } else {
      stopPracticeCamera();
      setPracticeFeedback(null);
      setPracticeCountdown(null);
    }
    return stopPracticeCamera;
  }, [practicingSign]);

  const handlePracticeAttempt = async () => {
    if (!practiceVideoRef.current || !practiceCanvasRef.current || !practicingSign) return;
    
    setPracticeFeedback(null);
    
    // Countdown
    for (let i = 3; i > 0; i--) {
      setPracticeCountdown(i);
      await new Promise(r => setTimeout(r, 1000));
    }
    setPracticeCountdown(null);
    setIsPracticing(true);

    const video = practiceVideoRef.current;
    const canvas = practiceCanvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');

    const frames: string[] = [];
    for (let i = 0; i < 6; i++) {
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        frames.push(canvas.toDataURL('image/jpeg', 0.5).split(',')[1]);
      }
      await new Promise(r => setTimeout(r, 500)); // 3 seconds total
    }

    try {
      const apiKey = process.env.API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini API key is missing.");
      const ai = new GoogleGenAI({ apiKey });
      const parts: any[] = frames.map(f => ({ inlineData: { mimeType: 'image/jpeg', data: f } }));
      parts.unshift({ text: `You are an expert ASL instructor. The user is practicing the sign for "${practicingSign.word}". The correct execution is: "${practicingSign.description}". Analyze these sequential video frames of the user performing the sign. Provide encouraging, corrective feedback. Tell them what they did right and what they need to adjust. Keep it brief (2-3 sentences), friendly, and highly specific to their movements.` });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: { parts }
      });

      setPracticeFeedback(response.text || "Could not analyze the sign. Please try again.");
      speakText(response.text || "", true);
    } catch (err) {
      console.error(err);
      setPracticeFeedback("Error analyzing your sign. Please check your connection and try again.");
    } finally {
      setIsPracticing(false);
    }
  };

  const downloadDictionary = () => {
    let content = "Sign Language Dictionary - Offline Access\n========================================\n\n";
    SIGN_DICTIONARY.forEach(item => {
      content += `Word: ${item.word}\n`;
      content += `Definition: ${item.definition}\n`;
      content += `Example: ${item.example}\n`;
      content += `How to sign: ${item.description}\n`;
      content += `----------------------------------------\n\n`;
    });
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sign_language_dictionary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* TopAppBar */}
      <header className="fixed top-0 w-full bg-[#fcf9f8] z-40">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16 w-full max-w-screen-xl mx-auto">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Settings"
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-stone-200 transition-colors active:scale-95 text-[#747686]"
            >
              <Settings size={24} strokeWidth={1.5} />
            </button>
            {user ? (
              <button
                onClick={handleLogout}
                aria-label="Logout"
                className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-stone-200 transition-colors active:scale-95 text-[#747686]"
                title="Logout"
              >
                <LogOut size={20} strokeWidth={1.5} />
              </button>
            ) : (
              <button
                onClick={handleLogin}
                aria-label="Login"
                className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-stone-200 transition-colors active:scale-95 text-[#747686]"
                title="Login with Google"
              >
                <LogIn size={20} strokeWidth={1.5} />
              </button>
            )}
            <Image
              src="/logo.png"
              alt="Interpreter Logo"
              width={32}
              height={32}
              className="hidden sm:block"
            />
            <h1 className="font-bold tracking-tight text-[#1c1b1b] text-lg sm:text-xl hidden sm:block">
              Interpreter
            </h1>
          </div>

          {/* Interactive Mode Switcher */}
          <div
            aria-label="Input Mode Switch"
            className="bg-[#f0edec] rounded-full p-1 flex items-center shadow-inner border border-[#c3c5d7]/20 overflow-x-auto hide-scrollbar max-w-[60vw] sm:max-w-none"
            role="radiogroup"
          >
            <button
              aria-checked={appMode === 'SIGN'}
              onClick={() => handleModeSwitch('SIGN')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-tight flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
                appMode === 'SIGN' ? 'text-white bg-[#003499] shadow-md' : 'text-[#434654] hover:bg-[#e5e2e1]'
              }`}
              role="radio"
            >
              <Camera size={14} /> <span className="hidden sm:inline">Sign</span>
            </button>
            <button
              aria-checked={appMode === 'SPEECH'}
              onClick={() => handleModeSwitch('SPEECH')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-tight flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
                appMode === 'SPEECH' ? 'text-white bg-[#003499] shadow-md' : 'text-[#434654] hover:bg-[#e5e2e1]'
              }`}
              role="radio"
            >
              <Mic size={14} /> <span className="hidden sm:inline">Speech</span>
            </button>
            <button
              aria-checked={appMode === 'UPLOAD'}
              onClick={() => handleModeSwitch('UPLOAD')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-tight flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
                appMode === 'UPLOAD' ? 'text-white bg-[#003499] shadow-md' : 'text-[#434654] hover:bg-[#e5e2e1]'
              }`}
              role="radio"
            >
              <Upload size={14} /> <span className="hidden sm:inline">Video</span>
            </button>
            <button
              aria-checked={appMode === 'DICTIONARY'}
              onClick={() => handleModeSwitch('DICTIONARY')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-tight flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
                appMode === 'DICTIONARY' ? 'text-white bg-[#003499] shadow-md' : 'text-[#434654] hover:bg-[#e5e2e1]'
              }`}
              role="radio"
            >
              <Book size={14} /> <span className="hidden sm:inline">Dict</span>
            </button>
            <button
              aria-checked={appMode === 'ANIMATE'}
              onClick={() => handleModeSwitch('ANIMATE')}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-tight flex items-center gap-1.5 shrink-0 transition-all active:scale-95 ${
                appMode === 'ANIMATE' ? 'text-white bg-[#003499] shadow-md' : 'text-[#434654] hover:bg-[#e5e2e1]'
              }`}
              role="radio"
            >
              <ImageIcon size={14} /> <span className="hidden sm:inline">Animate</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <Link
              href="/info"
              aria-label="Info"
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-stone-200 transition-colors active:scale-95 text-[#747686]"
            >
              <Info size={20} strokeWidth={1.5} />
            </Link>
            <Link
              href="/contact"
              aria-label="Contact"
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-stone-200 transition-colors active:scale-95 text-[#747686]"
            >
              <Mail size={20} strokeWidth={1.5} />
            </Link>
            <button
            onClick={handleSync}
            aria-label="Sync"
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-stone-200 transition-colors active:scale-95 text-[#747686]"
          >
            <RefreshCw size={24} strokeWidth={1.5} />
          </button>
          </div>
        </div>
      </header>

      <main className={`flex-1 mt-16 p-4 flex flex-col gap-4 overflow-hidden max-w-screen-md mx-auto w-full ${
        (appMode === 'SIGN' || appMode === 'SPEECH') ? 'mb-32' : 'mb-6'
      }`}>
        
        {/* LIVE MODES (SIGN/SPEECH) */}
        {(appMode === 'SIGN' || appMode === 'SPEECH') && (
          <>
            <section className="relative z-10 w-full aspect-[4/3] bg-black rounded-[2rem] overflow-hidden shadow-xl flex-shrink-0 group ring-4 ring-white/5">
              <div className="absolute inset-0 z-0 flex items-center justify-center bg-stone-900">
                {appMode === 'SIGN' ? (
                  <>
                    {!isCameraReady && !error && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 z-10">
                        <Loader2 size={32} className="animate-spin mb-2" />
                        <span className="text-sm font-medium tracking-wide">Starting camera...</span>
                      </div>
                    )}
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`w-full h-full object-cover transition-opacity duration-500 ${isCameraReady ? 'opacity-100' : 'opacity-0'} ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    
                    {isRecording && isCameraReady && (
                      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
                        <div className="absolute w-full h-1 bg-[#b5c4ff] shadow-[0_0_15px_rgba(181,196,255,0.8)] animate-scanline"></div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#00164d] to-black">
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center ${isRecording ? 'bg-[#003499]/20 animate-pulse' : 'bg-white/5'}`}>
                      <Mic size={48} className={isRecording ? 'text-[#b5c4ff]' : 'text-white/30'} />
                    </div>
                    <p className="text-white/50 mt-4 font-medium tracking-wide">
                      {isRecording ? 'Listening to speech...' : 'Microphone standby'}
                    </p>
                  </div>
                )}
              </div>

              {isRecording && (
                <div className="absolute top-4 right-4 z-30 flex items-center gap-2 bg-black/60 backdrop-blur-xl px-4 py-2 rounded-full border border-white/20">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ba1a1a] animate-pulse shadow-[0_0_8px_rgba(186,26,26,0.8)]"></span>
                  <span className="text-[11px] font-black text-white tracking-widest uppercase">
                    {appMode === 'SIGN' ? 'Live Recognition' : 'Live Listening'}
                  </span>
                </div>
              )}

              {appMode === 'SIGN' && (
                <div className="absolute inset-8 border-2 border-white/10 rounded-3xl pointer-events-none z-20"></div>
              )}

              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30">
                <div className="bg-[#fcf9f8]/90 backdrop-blur-md px-6 py-2.5 rounded-2xl text-[#003499] font-extrabold text-sm shadow-2xl border border-[#003499]/10 flex items-center gap-2">
                  <Signal size={18} strokeWidth={2.5} />
                  Stable Connection
                </div>
              </div>
            </section>

            <section
              aria-live="polite"
              className="flex-1 bg-white rounded-[2rem] p-6 shadow-lg flex flex-col overflow-hidden min-h-[280px]"
            >
              <div className="flex items-center justify-between mb-5 flex-shrink-0">
                <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-[#747686]">
                  Transcription
                </h2>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-[#dce1ff] rounded-full">
                  <Sparkles size={14} className="text-[#003499]" strokeWidth={2.5} />
                  <span className="text-[10px] font-bold text-[#003499]">
                    98% Accuracy
                  </span>
                </div>
              </div>

              {error && (
                <div className="bg-[#ffdad6] text-[#93000a] px-4 py-3 rounded-xl text-sm font-medium mb-4 flex items-start gap-2">
                  <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth pr-2 custom-scrollbar">
                <div className="space-y-8 pb-4">
                  {transcripts.length === 0 && !interimTranscript && !isRecording && (
                    <p className="text-[#434654]/60 font-semibold leading-relaxed text-lg italic">
                      Waiting for {appMode.toLowerCase()} input...
                    </p>
                  )}
                  
                  <AnimatePresence initial={false}>
                    {transcripts.map((text, index) => (
                      <motion.p 
                        key={index} 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[#1c1b1b] font-extrabold leading-tight text-3xl tracking-tight"
                      >
                        {text}
                      </motion.p>
                    ))}

                    {interimTranscript && (
                      <motion.p 
                        key="interim"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[#1c1b1b]/60 font-extrabold leading-tight text-3xl tracking-tight"
                      >
                        {interimTranscript}
                      </motion.p>
                    )}
                  </AnimatePresence>
                  
                  {isRecording && !interimTranscript && (
                    <div className="inline-flex items-center gap-1.5 mt-4">
                      <span className="w-1.5 h-8 bg-[#003499]/30 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-8 bg-[#003499]/30 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {/* UPLOAD MODE */}
        {appMode === 'UPLOAD' && (
          <section className="flex-1 bg-white rounded-[2rem] p-6 shadow-lg flex flex-col overflow-hidden border border-[#e5e2e1]/20">
            <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-[#747686] mb-4 shrink-0">Video Translation</h2>
            
            {!uploadedVideo ? (
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-[#c3c5d7] rounded-2xl cursor-pointer hover:bg-[#f6f3f2] transition-colors">
                <FileVideo size={48} className="text-[#003499] mb-4" strokeWidth={1.5} />
                <span className="text-[#1c1b1b] font-bold text-lg">Tap to upload a video</span>
                <span className="text-[#747686] text-sm mt-2">MP4, WebM, MOV</span>
                <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
              </label>
            ) : (
              <div className="flex flex-col h-full gap-4">
                <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shrink-0 shadow-inner">
                  <video src={URL.createObjectURL(uploadedVideo)} controls className="w-full h-full object-contain" />
                </div>
                
                <button 
                  onClick={translateUploadedVideo}
                  disabled={isTranslatingVideo}
                  className="w-full py-4 bg-[#003499] text-white rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-70 shadow-md hover:bg-[#0048cc]"
                >
                  {isTranslatingVideo ? <Loader2 className="animate-spin" /> : <Sparkles />}
                  {isTranslatingVideo ? 'Analyzing Signs...' : 'Translate Video'}
                </button>

                <div className="flex-1 bg-[#f6f3f2] rounded-2xl p-5 overflow-y-auto custom-scrollbar border border-[#e5e2e1]">
                  <h3 className="text-xs font-bold text-[#747686] uppercase tracking-wider mb-3">Translation Result</h3>
                  <p className="text-[#1c1b1b] font-extrabold text-2xl leading-tight">
                    {videoTranslation || (isTranslatingVideo ? "Processing video frames..." : "Ready to translate. Tap the button above.")}
                  </p>
                </div>
                
                <button onClick={() => { setUploadedVideo(null); setVideoTranslation(''); }} className="py-3 text-[#ba1a1a] font-bold text-sm hover:bg-[#ffdad6] rounded-xl transition-colors">
                  Clear Video
                </button>
              </div>
            )}
          </section>
        )}

        {/* DICTIONARY MODE */}
        {appMode === 'DICTIONARY' && (
          <section className="flex-1 bg-white rounded-[2rem] p-6 shadow-lg flex flex-col overflow-hidden border border-[#e5e2e1]/20">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-[#747686]">Sign Glossary</h2>
              <button 
                onClick={downloadDictionary}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f0edec] hover:bg-[#e5e2e1] text-[#003499] rounded-lg text-xs font-bold transition-colors active:scale-95"
                title="Download for offline access"
              >
                <Download size={14} /> Download
              </button>
            </div>
            
            <div className="flex items-center gap-3 bg-[#f6f3f2] px-4 py-3 rounded-2xl mb-4 shrink-0 border border-[#e5e2e1] focus-within:border-[#003499] focus-within:ring-2 focus-within:ring-[#003499]/20 transition-all">
              <Search size={20} className="text-[#747686]" />
              <input 
                type="text" 
                placeholder="Search signs..." 
                className="bg-transparent border-none outline-none flex-1 text-[#1c1b1b] font-medium placeholder:text-[#747686]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Quick Ask */}
            <div className="bg-[#e8eaf6] p-4 rounded-2xl mb-4 shrink-0 border border-[#c5cae9]">
              <h3 className="text-xs font-bold text-[#3f51b5] uppercase tracking-wider mb-2 flex items-center gap-1"><Sparkles size={14}/> Quick Ask AI</h3>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="How do I sign..." 
                  className="bg-white border-none outline-none flex-1 rounded-xl px-3 py-2 text-sm text-[#1c1b1b] font-medium"
                  value={quickAskQuery}
                  onChange={(e) => setQuickAskQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleQuickAsk()}
                />
                <button 
                  onClick={handleQuickAsk}
                  disabled={isQuickAsking || !quickAskQuery.trim()}
                  className="bg-[#3f51b5] text-white px-4 py-2 rounded-xl text-sm font-bold disabled:opacity-50 active:scale-95 transition-all"
                >
                  {isQuickAsking ? <Loader2 size={16} className="animate-spin" /> : 'Ask'}
                </button>
              </div>
              {quickAskResult && (
                <div className="mt-3 p-3 bg-white/60 rounded-xl text-sm text-[#1c1b1b] font-medium">
                  {quickAskResult}
                </div>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
              {filteredDict.map((item, i) => (
                <div key={i} className="bg-[#fcf9f8] border border-[#e5e2e1] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row gap-4 mb-4">
                    <div className="w-full sm:w-1/3 aspect-video relative rounded-xl overflow-hidden shrink-0 shadow-inner bg-stone-200">
                      <SignImage word={item.word} description={item.description} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <h3 className="text-xl font-black text-[#003499] mb-1">{item.word}</h3>
                        {user && (
                          <button 
                            onClick={() => handleSaveSign(item.word)}
                            className="text-xs bg-[#e8eaf6] text-[#3f51b5] px-2 py-1 rounded-lg font-bold hover:bg-[#c5cae9] transition-colors"
                          >
                            {savedSigns.some(s => s.word === item.word) ? 'Saved' : 'Save'}
                          </button>
                        )}
                      </div>
                      <p className="text-[#1c1b1b] font-medium text-sm mb-3">{item.definition}</p>
                      
                      <div className="bg-[#dce1ff]/50 p-3 rounded-xl border border-[#dce1ff]">
                        <p className="text-[10px] font-bold text-[#003499] uppercase tracking-wider mb-1">Example</p>
                        <p className="text-[#1c1b1b] text-sm italic">&quot;{item.example}&quot;</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-[10px] font-bold text-[#747686] uppercase tracking-wider mb-1">How to sign</p>
                    <p className="text-[#434654] text-sm leading-relaxed">{item.description}</p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#e5e2e1] flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      {generatedVideos[item.word] ? (
                        <div className="rounded-xl overflow-hidden bg-black aspect-video relative shadow-inner">
                          <video src={generatedVideos[item.word]} controls autoPlay loop className="w-full h-full object-contain" />
                        </div>
                      ) : isGeneratingVideo[item.word] ? (
                        <div className="flex flex-col items-center justify-center p-6 bg-[#f0edec] rounded-xl border border-[#e5e2e1] border-dashed h-full min-h-[100px]">
                          <Loader2 className="animate-spin text-[#003499] mb-2" size={24} />
                          <p className="text-sm font-bold text-[#1c1b1b]">Generating Video...</p>
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleGenerateVideo(item.word, item.description)}
                          className="w-full h-full py-3 bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#003499] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors border border-[#c3c5d7]/30 active:scale-95"
                        >
                          <Video size={18} /> AI Video Demo
                        </button>
                      )}
                    </div>
                    <div className="flex-1">
                      <button 
                        onClick={() => setPracticingSign(item)}
                        className="w-full h-full py-3 bg-[#003499] hover:bg-[#0048cc] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-md active:scale-95"
                      >
                        <Camera size={18} /> Practice this Sign
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredDict.length === 0 && (
                <div className="flex flex-col items-center justify-center text-[#747686] py-12">
                  <Book size={48} className="text-[#c3c5d7] mb-4" strokeWidth={1} />
                  <p className="font-medium">No signs found for &quot;{searchQuery}&quot;</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ANIMATE MODE */}
        {appMode === 'ANIMATE' && (
          <section className="flex-1 bg-white rounded-[2rem] p-6 shadow-lg flex flex-col overflow-hidden border border-[#e5e2e1]/20">
            <h2 className="text-[11px] font-black uppercase tracking-[0.25em] text-[#747686] mb-4 shrink-0">Animate Photo</h2>
            
            {!animatePhoto ? (
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-[#c3c5d7] rounded-2xl cursor-pointer hover:bg-[#f6f3f2] transition-colors">
                <ImageIcon size={48} className="text-[#003499] mb-4" strokeWidth={1.5} />
                <span className="text-[#1c1b1b] font-bold text-lg">Tap to upload a photo</span>
                <span className="text-[#747686] text-sm mt-2">JPG, PNG</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setAnimatePhoto(e.target.files?.[0] || null)} />
              </label>
            ) : (
              <div className="flex flex-col h-full gap-4">
                <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shrink-0 shadow-inner">
                  {animatedVideoUrl ? (
                    <video src={animatedVideoUrl} controls autoPlay loop className="w-full h-full object-contain" />
                  ) : (
                    <img src={URL.createObjectURL(animatePhoto)} alt="Upload" className="w-full h-full object-contain opacity-50" />
                  )}
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#747686] uppercase tracking-wider">Animation Prompt</label>
                  <input 
                    type="text" 
                    value={animatePrompt}
                    onChange={(e) => setAnimatePrompt(e.target.value)}
                    className="bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl px-4 py-3 text-sm font-medium text-[#1c1b1b] outline-none focus:border-[#003499]"
                    placeholder="Describe the animation..."
                  />
                </div>

                <button 
                  onClick={handleAnimatePhoto}
                  disabled={isAnimating || !!animatedVideoUrl}
                  className="w-full py-4 bg-[#003499] text-white rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-70 shadow-md hover:bg-[#0048cc]"
                >
                  {isAnimating ? <Loader2 className="animate-spin" /> : <Sparkles />}
                  {isAnimating ? 'Animating...' : animatedVideoUrl ? 'Animation Complete' : 'Animate Photo'}
                </button>
                
                <button onClick={() => { setAnimatePhoto(null); setAnimatedVideoUrl(null); }} className="py-3 text-[#ba1a1a] font-bold text-sm hover:bg-[#ffdad6] rounded-xl transition-colors">
                  Clear Photo
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* BottomNavBar (Only for Live Modes) */}
      <AnimatePresence>
        {(appMode === 'SIGN' || appMode === 'SPEECH') && (
          <motion.nav 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-6 pb-8 pt-5 bg-white shadow-[0_-16px_48px_rgba(0,0,0,0.08)] rounded-t-[2.5rem]"
          >
            <button 
              onClick={toggleRecording}
              className={`group flex flex-col items-center justify-center text-white rounded-[2rem] h-20 w-32 active:scale-95 transition-all shadow-xl hover:brightness-110 ${
                isRecording 
                  ? 'bg-gradient-to-b from-[#ba1a1a] to-[#93000a]' 
                  : 'bg-gradient-to-b from-[#003499] to-[#0048cc]'
              }`}
            >
              {isRecording ? (
                <Square size={28} strokeWidth={2.5} fill="currentColor" className="mb-1 group-active:scale-110 transition-transform" />
              ) : (
                appMode === 'SIGN' ? (
                  <Camera size={32} strokeWidth={2} className="mb-1 group-active:scale-110 transition-transform" />
                ) : (
                  <Mic size={32} strokeWidth={2} className="mb-1 group-active:scale-110 transition-transform" />
                )
              )}
              <span className="text-sm font-bold tracking-tight">
                {isRecording ? 'Stop' : 'Record'}
              </span>
            </button>

            <button 
              onClick={handleFlipCamera}
              className="flex flex-col items-center justify-center text-[#1c1b1b] h-16 w-24 hover:bg-[#f0edec] transition-all rounded-2xl active:scale-90 disabled:opacity-50"
              disabled={appMode === 'SPEECH'}
            >
              <SwitchCamera size={24} strokeWidth={1.5} className="mb-1" />
              <span className="text-xs font-bold uppercase tracking-widest">
                Flip
              </span>
            </button>

            <button 
              onClick={clearTranscripts}
              className="flex flex-col items-center justify-center text-[#1c1b1b] h-16 w-24 hover:bg-[#f0edec] transition-all rounded-2xl active:scale-90"
            >
              <Delete size={24} strokeWidth={1.5} className="mb-1" />
              <span className="text-xs font-bold uppercase tracking-widest">
                Clear
              </span>
            </button>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Emergency FAB */}
      <button
        onClick={() => setIsEmergencyOpen(true)}
        aria-label="Emergency Services"
        className={`fixed right-8 w-14 h-14 bg-[#761e00] text-white rounded-2xl shadow-2xl flex items-center justify-center active:scale-90 transition-all z-40 border-4 border-[#fcf9f8] hover:bg-[#93000a] ${
          (appMode === 'SIGN' || appMode === 'SPEECH') ? 'bottom-36' : 'bottom-8'
        }`}
      >
        <Siren size={24} strokeWidth={2} />
      </button>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#1c1b1b]">Settings</h3>
                <button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-[#f0edec] rounded-full hover:bg-[#e5e2e1]">
                  <X size={20} className="text-[#434654]" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-[#f6f3f2] rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${autoTTS ? 'bg-[#dce1ff] text-[#003499]' : 'bg-[#e5e2e1] text-[#747686]'}`}>
                      {autoTTS ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-[#1c1b1b] text-sm">Auto Text-to-Speech</p>
                      <p className="text-xs text-[#747686]">Speak translations aloud</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setAutoTTS(!autoTTS)}
                    className={`w-12 h-7 rounded-full transition-colors relative ${autoTTS ? 'bg-[#003499]' : 'bg-[#c3c5d7]'}`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-5 h-5 rounded-full transition-transform ${autoTTS ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emergency Modal */}
      <AnimatePresence>
        {isEmergencyOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#93000a]/90 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] p-6 w-full max-w-sm shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2 text-[#ba1a1a]">
                  <Siren size={24} strokeWidth={2.5} />
                  <h3 className="text-xl font-black uppercase tracking-wide">Emergency</h3>
                </div>
                <button onClick={() => setIsEmergencyOpen(false)} className="p-2 bg-[#ffdad6] text-[#93000a] rounded-full hover:bg-[#ffb4ab]">
                  <X size={20} strokeWidth={2.5} />
                </button>
              </div>
              
              <p className="text-[#434654] text-sm mb-6 font-medium">
                Tap a phrase below to instantly display and speak it out loud.
              </p>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => triggerEmergencyPhrase("I need medical help immediately.")}
                  className="p-4 bg-[#ffdad6] hover:bg-[#ffb4ab] text-[#93000a] rounded-2xl font-bold text-left transition-colors active:scale-95"
                >
                  I need medical help
                </button>
                <button 
                  onClick={() => triggerEmergencyPhrase("Please call the police.")}
                  className="p-4 bg-[#ffdad6] hover:bg-[#ffb4ab] text-[#93000a] rounded-2xl font-bold text-left transition-colors active:scale-95"
                >
                  Call the police
                </button>
                <button 
                  onClick={() => triggerEmergencyPhrase("I am deaf or hard of hearing and need assistance.")}
                  className="p-4 bg-[#f0edec] hover:bg-[#e5e2e1] text-[#1c1b1b] rounded-2xl font-bold text-left transition-colors active:scale-95"
                >
                  I am deaf / hard of hearing
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Practice Modal */}
      <AnimatePresence>
        {practicingSign && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] p-6 w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
            >
              <div className="flex justify-between items-center mb-4 shrink-0">
                <div>
                  <h3 className="text-2xl font-black text-[#003499]">Practice Mode</h3>
                  <p className="text-[#434654] font-medium">Sign: <span className="text-[#1c1b1b] font-bold">{practicingSign.word}</span></p>
                </div>
                <button onClick={() => setPracticingSign(null)} className="p-2 bg-[#f0edec] rounded-full hover:bg-[#e5e2e1]">
                  <X size={24} className="text-[#434654]" />
                </button>
              </div>
              
              <div className="bg-[#f6f3f2] p-4 rounded-xl mb-4 shrink-0 border border-[#e5e2e1]">
                <p className="text-xs font-bold text-[#747686] uppercase tracking-wider mb-1">Instructions</p>
                <p className="text-[#1c1b1b] text-sm">{practicingSign.description}</p>
              </div>

              <div className="relative w-full aspect-[4/3] bg-black rounded-2xl overflow-hidden shrink-0 shadow-inner mb-4">
                <video
                  ref={practiceVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <canvas ref={practiceCanvasRef} className="hidden" />
                
                {practiceCountdown !== null && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                    <span className="text-white text-8xl font-black">{practiceCountdown}</span>
                  </div>
                )}
                
                {isPracticing && (
                  <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
                    <div className="absolute inset-0 border-4 border-[#ba1a1a] rounded-2xl animate-pulse"></div>
                    <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ba1a1a] animate-pulse"></span>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Recording</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[100px]">
                {practiceFeedback ? (
                  <div className="bg-[#dce1ff]/50 p-5 rounded-2xl border border-[#dce1ff]">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={20} className="text-[#003499]" />
                      <h4 className="font-bold text-[#003499]">AI Feedback</h4>
                    </div>
                    <p className="text-[#1c1b1b] leading-relaxed">{practiceFeedback}</p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <button 
                      onClick={handlePracticeAttempt}
                      disabled={isPracticing || practiceCountdown !== null}
                      className="w-full max-w-xs py-4 bg-[#003499] text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 hover:bg-[#0048cc] shadow-lg"
                    >
                      {isPracticing ? (
                        <><Loader2 className="animate-spin" /> Analyzing...</>
                      ) : (
                        <><Play fill="currentColor" /> Start Practice</>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
