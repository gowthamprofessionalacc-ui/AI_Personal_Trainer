/**
 * MediaPipe Pose Loader
 * Lazy-loads and initializes MediaPipe Pose detection
 */

let poseInstance = null;
let isLoading = false;
let loadPromise = null;

/**
 * Load MediaPipe Pose library
 * @returns {Promise<Object>} MediaPipe Pose instance
 */
export async function loadMediaPipePose() {
    // Return existing instance if already loaded
    if (poseInstance) {
        return poseInstance;
    }

    // Return existing promise if already loading
    if (isLoading) {
        return loadPromise;
    }

    isLoading = true;

    loadPromise = new Promise(async (resolve, reject) => {
        try {
            // Dynamically import MediaPipe modules
            const { Pose } = await import('@mediapipe/pose');
            const { Camera } = await import('@mediapipe/camera_utils');

            // Create pose instance with configuration
            const pose = new Pose({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
                }
            });

            // Configure pose detection
            pose.setOptions({
                modelComplexity: 1, // 0=Lite, 1=Full, 2=Heavy
                smoothLandmarks: true,
                enableSegmentation: false,
                smoothSegmentation: false,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            poseInstance = { pose, Camera };
            isLoading = false;
            resolve(poseInstance);
        } catch (error) {
            isLoading = false;
            poseInstance = null;
            reject(new Error(`Failed to load MediaPipe: ${error.message}`));
        }
    });

    return loadPromise;
}

/**
 * Initialize pose detection with video element
 * @param {HTMLVideoElement} videoElement - Video element for camera feed
 * @param {Function} onResults - Callback for pose results
 * @returns {Promise<Object>} Camera controller
 */
export async function initializePoseDetection(videoElement, onResults) {
    try {
        const { pose, Camera } = await loadMediaPipePose();

        // Set results callback
        pose.onResults(onResults);

        // Create camera
        const camera = new Camera(videoElement, {
            onFrame: async () => {
                await pose.send({ image: videoElement });
            },
            width: 640,
            height: 480
        });

        return { camera, pose };
    } catch (error) {
        throw new Error(`Failed to initialize pose detection: ${error.message}`);
    }
}

/**
 * Check if MediaPipe is supported in current browser
 * @returns {boolean} Support status
 */
export function isMediaPipeSupported() {
    // Check for required browser APIs
    const hasGetUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const hasWebGL = (() => {
        try {
            const canvas = document.createElement('canvas');
            return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
        } catch (e) {
            return false;
        }
    })();

    return hasGetUserMedia && hasWebGL;
}

/**
 * Get camera permissions
 * @returns {Promise<MediaStream>} Camera stream
 */
export async function getCameraStream() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user'
            },
            audio: false
        });
        return stream;
    } catch (error) {
        if (error.name === 'NotAllowedError') {
            throw new Error('Camera permission denied. Please allow camera access.');
        } else if (error.name === 'NotFoundError') {
            throw new Error('No camera found on this device.');
        } else {
            throw new Error(`Camera error: ${error.message}`);
        }
    }
}

/**
 * Clean up MediaPipe resources
 */
export function cleanup() {
    if (poseInstance) {
        poseInstance.pose.close();
        poseInstance = null;
    }
    isLoading = false;
    loadPromise = null;
}
