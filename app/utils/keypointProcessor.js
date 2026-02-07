/**
 * Keypoint Processor
 * Processes raw MediaPipe keypoints for backend analysis
 */

/**
 * Convert MediaPipe landmarks to our format
 * @param {Array} landmarks - MediaPipe pose landmarks
 * @returns {Array} Processed keypoints
 */
export function processKeypoints(landmarks) {
    if (!landmarks || !Array.isArray(landmarks)) {
        return null;
    }

    return landmarks.map((landmark, index) => ({
        index,
        x: landmark.x,
        y: landmark.y,
        z: landmark.z,
        visibility: landmark.visibility || 0
    }));
}

/**
 * Filter out low-confidence keypoints
 * @param {Array} keypoints - Processed keypoints
 * @param {number} threshold - Minimum visibility threshold (0-1)
 * @returns {Array} Filtered keypoints
 */
export function filterLowConfidence(keypoints, threshold = 0.5) {
    if (!keypoints) return null;

    return keypoints.map(kp => {
        if (kp.visibility < threshold) {
            return { ...kp, x: 0, y: 0, z: 0, visibility: 0 };
        }
        return kp;
    });
}

/**
 * Normalize keypoints to frame dimensions
 * @param {Array} keypoints - Processed keypoints
 * @param {number} width - Frame width
 * @param {number} height - Frame height
 * @returns {Array} Normalized keypoints
 */
export function normalizeKeypoints(keypoints, width, height) {
    if (!keypoints) return null;

    return keypoints.map(kp => ({
        ...kp,
        x: kp.x * width,
        y: kp.y * height,
        z: kp.z * width // Approximate depth normalization
    }));
}

/**
 * Prepare keypoints for API transmission
 * @param {Array} landmarks - MediaPipe pose landmarks
 * @param {Object} options - Processing options
 * @returns {Object} Ready-to-send data
 */
export function prepareForAPI(landmarks, options = {}) {
    const {
        confidenceThreshold = 0.5,
        includeZ = false
    } = options;

    if (!landmarks) {
        return null;
    }

    let keypoints = processKeypoints(landmarks);
    keypoints = filterLowConfidence(keypoints, confidenceThreshold);

    // Optionally remove Z coordinate to reduce payload size
    if (!includeZ) {
        keypoints = keypoints.map(({ x, y, visibility, index }) => ({
            index,
            x,
            y,
            visibility
        }));
    }

    return keypoints;
}

/**
 * Create frame batch for analysis
 * Useful for reducing API calls by batching frames
 */
export class FrameBatcher {
    constructor(batchSize = 5, interval = 500) {
        this.batchSize = batchSize;
        this.interval = interval;
        this.frames = [];
        this.lastSent = Date.now();
    }

    addFrame(keypoints) {
        this.frames.push({
            timestamp: Date.now(),
            keypoints
        });

        // Keep only recent frames
        if (this.frames.length > this.batchSize) {
            this.frames.shift();
        }
    }

    shouldSend() {
        const timeSinceLastSend = Date.now() - this.lastSent;
        return timeSinceLastSend >= this.interval && this.frames.length > 0;
    }

    getBatch() {
        if (this.frames.length === 0) return null;

        const batch = [...this.frames];
        this.lastSent = Date.now();
        return batch;
    }

    getLatestFrame() {
        return this.frames[this.frames.length - 1] || null;
    }

    getPreviousFrame() {
        return this.frames[this.frames.length - 2] || null;
    }

    clear() {
        this.frames = [];
    }
}

/**
 * Smooth keypoints over time to reduce jitter
 */
export class KeypointSmoother {
    constructor(smoothingFactor = 0.5) {
        this.smoothingFactor = smoothingFactor;
        this.previousKeypoints = null;
    }

    smooth(currentKeypoints) {
        if (!this.previousKeypoints) {
            this.previousKeypoints = currentKeypoints;
            return currentKeypoints;
        }

        const smoothed = currentKeypoints.map((kp, i) => {
            const prev = this.previousKeypoints[i];
            if (!prev || kp.visibility < 0.3) {
                return kp;
            }

            return {
                ...kp,
                x: prev.x * this.smoothingFactor + kp.x * (1 - this.smoothingFactor),
                y: prev.y * this.smoothingFactor + kp.y * (1 - this.smoothingFactor),
                z: prev.z * this.smoothingFactor + kp.z * (1 - this.smoothingFactor)
            };
        });

        this.previousKeypoints = smoothed;
        return smoothed;
    }

    reset() {
        this.previousKeypoints = null;
    }
}
