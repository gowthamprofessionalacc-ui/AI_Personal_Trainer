'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Camera,
    CameraOff,
    Loader2,
    AlertCircle,
    Video,
    Home,
    Play,
    Pause
} from 'lucide-react';
import PoseCanvas from '../components/PoseCanvas';
import FormFeedbackPanel from '../components/FormFeedbackPanel';
import { prepareForAPI, FrameBatcher, KeypointSmoother } from '../utils/keypointProcessor';

export default function FormCheckPage() {
    const router = useRouter();
    const [isWebcamActive, setIsWebcamActive] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState(null);
    const [landmarks, setLandmarks] = useState(null);
    const [formFeedback, setFormFeedback] = useState(null);
    const [detectedExercise, setDetectedExercise] = useState('unknown');
    const [fps, setFps] = useState(0);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const poseRef = useRef(null);
    const cameraRef = useRef(null);
    const batcherRef = useRef(new FrameBatcher(3, 500)); // Analyze every 500ms
    const smootherRef = useRef(new KeypointSmoother(0.5));
    const fpsCounterRef = useRef({ frames: 0, lastTime: Date.now() });

    // Start webcam and pose detection
    const startWebcam = async () => {
        try {
            setError(null);
            setIsWebcamActive(true);

            // Get camera stream
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                },
                audio: false
            });

            streamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }

            // Initialize MediaPipe Pose (using CDN script version for simplicity)
            await initPoseDetection();
            setIsAnalyzing(true);

        } catch (err) {
            console.error('Webcam error:', err);
            setError(err.message || 'Failed to access webcam');
            setIsWebcamActive(false);
        }
    };

    // Initialize pose detection using MediaPipe CDN
    const initPoseDetection = async () => {
        return new Promise((resolve, reject) => {
            // Check if Pose is available globally (loaded via CDN in layout)
            if (typeof window.Pose === 'undefined') {
                // Fallback: dynamically load script
                const script = document.createElement('script');
                script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js';
                script.crossOrigin = 'anonymous';
                script.onload = () => initPose(resolve, reject);
                script.onerror = () => reject(new Error('Failed to load MediaPipe'));
                document.head.appendChild(script);
            } else {
                initPose(resolve, reject);
            }
        });
    };

    const initPose = (resolve, reject) => {
        try {
            const pose = new window.Pose({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
            });

            pose.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            pose.onResults(onPoseResults);
            poseRef.current = pose;

            // Start camera processing
            const camera = new window.Camera(videoRef.current, {
                onFrame: async () => {
                    if (poseRef.current && videoRef.current) {
                        await poseRef.current.send({ image: videoRef.current });
                    }
                },
                width: 640,
                height: 480
            });

            cameraRef.current = camera;
            camera.start();

            resolve();
        } catch (err) {
            reject(err);
        }
    };

    // Handle pose detection results
    const onPoseResults = async (results) => {
        if (!results.poseLandmarks) {
            setLandmarks(null);
            return;
        }

        // Update FPS counter
        const counter = fpsCounterRef.current;
        counter.frames++;
        const now = Date.now();
        if (now - counter.lastTime >= 1000) {
            setFps(counter.frames);
            counter.frames = 0;
            counter.lastTime = now;
        }

        // Set landmarks for visualization
        setLandmarks(results.poseLandmarks);

        // Draw on canvas
        if (canvasRef.current && videoRef.current) {
            const canvas = canvasRef.current;
            const video = videoRef.current;
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
        }

        // Prepare keypoints for API
        const keypoints = prepareForAPI(results.poseLandmarks, {
            confidenceThreshold: 0.5,
            includeZ: false
        });

        // Smooth keypoints
        const smoothed = smootherRef.current.smooth(keypoints);

        // Add to batcher
        batcherRef.current.addFrame(smoothed);

        // Send to API if enough time has passed
        if (batcherRef.current.shouldSend() && isAnalyzing) {
            analyzeForm();
        }
    };

    // Analyze form via API
    const analyzeForm = async () => {
        try {
            const latestFrame = batcherRef.current.getLatestFrame();
            const previousFrame = batcherRef.current.getPreviousFrame();

            if (!latestFrame) return;

            const response = await fetch('/api/form-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    keypoints: latestFrame.keypoints,
                    previousKeypoints: previousFrame?.keypoints || null,
                    sessionId: 'session_' + Date.now()
                })
            });

            if (!response.ok) {
                throw new Error('Analysis failed');
            }

            const feedback = await response.json();
            setFormFeedback(feedback);
            setDetectedExercise(feedback.exercise);

        } catch (err) {
            console.error('Analysis error:', err);
        }
    };

    // Stop webcam
    const stopWebcam = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (cameraRef.current) {
            cameraRef.current.stop();
            cameraRef.current = null;
        }

        if (poseRef.current) {
            poseRef.current.close();
            poseRef.current = null;
        }

        setIsWebcamActive(false);
        setIsAnalyzing(false);
        setLandmarks(null);
        setFormFeedback(null);
    };

    // Toggle analysis
    const toggleAnalysis = () => {
        setIsAnalyzing(!isAnalyzing);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopWebcam();
        };
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-dark via-dark-700 to-dark-600">
            {/* Header */}
            <header className="border-b border-white/10 glass-dark sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <button
                                onClick={() => router.push('/')}
                                className="p-2 glass rounded-lg hover:glass-strong transition-all"
                            >
                                <Home className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                            <h1 className="text-lg sm:text-2xl font-bold gradient-text">
                                Live Form Analysis
                            </h1>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3">
                            {fps > 0 && (
                                <div className="px-2 sm:px-3 py-1 glass rounded-full text-xs sm:text-sm">
                                    <span className="text-gray-400">FPS:</span>
                                    <span className="text-accent font-medium ml-1">{fps}</span>
                                </div>
                            )}

                            {isWebcamActive && (
                                <button
                                    onClick={toggleAnalysis}
                                    className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-medium transition-all flex items-center gap-1 sm:gap-2 text-xs sm:text-base ${isAnalyzing
                                            ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                                            : 'glass text-gray-400'
                                        }`}
                                >
                                    {isAnalyzing ? <Pause className="w-3 h-3 sm:w-4 sm:h-4" /> : <Play className="w-3 h-3 sm:w-4 sm:h-4" />}
                                    <span className="hidden sm:inline">{isAnalyzing ? 'Analyzing' : 'Paused'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                    {/* Video Feed */}
                    <div className="lg:col-span-2">
                        <div className="card-premium">
                            <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
                                {!isWebcamActive ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <Camera className="w-20 h-20 text-gray-600 mb-4" />
                                        <button
                                            onClick={startWebcam}
                                            className="px-6 py-3 bg-gradient-to-r from-primary to-purple text-white rounded-xl font-medium hover:shadow-glow transition-all flex items-center gap-2"
                                        >
                                            <Video className="w-5 h-5" />
                                            Start Webcam
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <video
                                            ref={videoRef}
                                            className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
                                            playsInline
                                        />
                                        <canvas
                                            ref={canvasRef}
                                            className="absolute inset-0 w-full h-full transform scale-x-[-1]"
                                        />
                                        <PoseCanvas
                                            landmarks={landmarks}
                                            canvasRef={canvasRef}
                                            videoRef={videoRef}
                                            formFeedback={formFeedback}
                                        />

                                        <button
                                            onClick={stopWebcam}
                                            className="absolute top-4 right-4 p-3 bg-red-600 hover:bg-red-700 rounded-full text-white shadow-lg transition-all"
                                        >
                                            <CameraOff className="w-5 h-5" />
                                        </button>

                                        {/* Exercise Label */}
                                        {detectedExercise && detectedExercise !== 'unknown' && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="absolute bottom-4 left-4 px-4 py-2 bg-black/70 rounded-xl backdrop-blur-sm"
                                            >
                                                <p className="text-white font-bold capitalize text-lg">
                                                    {detectedExercise}
                                                </p>
                                            </motion.div>
                                        )}
                                    </>
                                )}

                                {error && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                                        <div className="text-center p-6">
                                            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                                            <p className="text-white font-medium mb-4">{error}</p>
                                            <button
                                                onClick={() => setError(null)}
                                                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-all"
                                            >
                                                Dismiss
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Instructions */}
                            <div className="mt-4 p-4 glass rounded-xl">
                                <h3 className="font-bold mb-2 text-accent">Instructions:</h3>
                                <ul className="text-sm text-gray-300 space-y-1">
                                    <li>• Ensure your entire body is visible in the frame</li>
                                    <li>• Perform exercises with controlled movement</li>
                                    <li>• Move back if limbs are cut off</li>
                                    <li>• Follow real-time corrections for best results</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Feedback Panel */}
                    <div>
                        <FormFeedbackPanel
                            feedback={formFeedback}
                            exercise={detectedExercise}
                        />
                    </div>
                </div>
            </main>

            {/* Load MediaPipe scripts */}
            <script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
                crossOrigin="anonymous"
            />
            <script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js"
                crossOrigin="anonymous"
            />
            <script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"
                crossOrigin="anonymous"
            />
            <script
                src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js"
                crossOrigin="anonymous"
            />
        </div>
    );
}
