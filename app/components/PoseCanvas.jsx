'use client';

import { useRef, useEffect } from 'react';
import { MEDIAPIPE_KEYPOINTS } from '../utils/angleRanges';

/**
 * Canvas overlay for drawing pose skeleton on video
 */
export default function PoseCanvas({
    landmarks,
    canvasRef,
    videoRef,
    formFeedback = null
}) {

    useEffect(() => {
        if (!canvasRef.current || !videoRef.current || !landmarks) return;

        const canvas = canvasRef.current;
        const video = videoRef.current;
        const ctx = canvas.getContext('2d');

        // Set canvas size to match video
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw skeleton
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height, formFeedback);
    }, [landmarks, formFeedback]);

    return null; // Canvas is passed as ref
}

/**
 * Draw the pose skeleton
 */
function drawSkeleton(ctx, landmarks, width, height, formFeedback) {
    // Define skeleton connections
    const connections = [
        // Torso
        [MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER, MEDIAPIPE_KEYPOINTS.RIGHT_SHOULDER],
        [MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER, MEDIAPIPE_KEYPOINTS.LEFT_HIP],
        [MEDIAPIPE_KEYPOINTS.RIGHT_SHOULDER, MEDIAPIPE_KEYPOINTS.RIGHT_HIP],
        [MEDIAPIPE_KEYPOINTS.LEFT_HIP, MEDIAPIPE_KEYPOINTS.RIGHT_HIP],

        // Left arm
        [MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER, MEDIAPIPE_KEYPOINTS.LEFT_ELBOW],
        [MEDIAPIPE_KEYPOINTS.LEFT_ELBOW, MEDIAPIPE_KEYPOINTS.LEFT_WRIST],
        [MEDIAPIPE_KEYPOINTS.LEFT_WRIST, MEDIAPIPE_KEYPOINTS.LEFT_INDEX],

        // Right arm
        [MEDIAPIPE_KEYPOINTS.RIGHT_SHOULDER, MEDIAPIPE_KEYPOINTS.RIGHT_ELBOW],
        [MEDIAPIPE_KEYPOINTS.RIGHT_ELBOW, MEDIAPIPE_KEYPOINTS.RIGHT_WRIST],
        [MEDIAPIPE_KEYPOINTS.RIGHT_WRIST, MEDIAPIPE_KEYPOINTS.RIGHT_INDEX],

        // Left leg
        [MEDIAPIPE_KEYPOINTS.LEFT_HIP, MEDIAPIPE_KEYPOINTS.LEFT_KNEE],
        [MEDIAPIPE_KEYPOINTS.LEFT_KNEE, MEDIAPIPE_KEYPOINTS.LEFT_ANKLE],
        [MEDIAPIPE_KEYPOINTS.LEFT_ANKLE, MEDIAPIPE_KEYPOINTS.LEFT_FOOT_INDEX],

        // Right leg
        [MEDIAPIPE_KEYPOINTS.RIGHT_HIP, MEDIAPIPE_KEYPOINTS.RIGHT_KNEE],
        [MEDIAPIPE_KEYPOINTS.RIGHT_KNEE, MEDIAPIPE_KEYPOINTS.RIGHT_ANKLE],
        [MEDIAPIPE_KEYPOINTS.RIGHT_ANKLE, MEDIAPIPE_KEYPOINTS.RIGHT_FOOT_INDEX],
    ];

    // Determine color based on form quality
    const getColor = () => {
        if (!formFeedback) return '#00FF00'; // Green default

        if (formFeedback.stop_warning) return '#FF0000'; // Red for danger

        const highSeverityErrors = formFeedback.mistakes?.filter(m => m.severity === 'high').length || 0;
        const mediumSeverityErrors = formFeedback.mistakes?.filter(m => m.severity === 'medium').length || 0;

        if (highSeverityErrors > 0) return '#FF6B00'; // Orange for high severity
        if (mediumSeverityErrors > 0) return '#FFD700'; // Yellow for medium

        return '#00FF00'; // Green for good form
    };

    const skeletonColor = getColor();

    // Draw connections
    ctx.strokeStyle = skeletonColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    connections.forEach(([startIdx, endIdx]) => {
        const start = landmarks[startIdx];
        const end = landmarks[endIdx];

        if (start && end && start.visibility > 0.5 && end.visibility > 0.5) {
            ctx.beginPath();
            ctx.moveTo(start.x * width, start.y * height);
            ctx.lineTo(end.x * width, end.y * height);
            ctx.stroke();
        }
    });

    // Draw keypoints
    landmarks.forEach((landmark, index) => {
        if (landmark.visibility > 0.5) {
            const x = landmark.x * width;
            const y = landmark.y * height;

            // Highlight problem joints if feedback available
            let pointColor = skeletonColor;
            let pointSize = 6;

            if (formFeedback && formFeedback.mistakes) {
                const affectedJoints = formFeedback.mistakes.flatMap(m => m.affected_joints || []);
                const jointName = getJointName(index);

                if (affectedJoints.includes(jointName)) {
                    pointColor = '#FF0000';
                    pointSize = 10;
                }
            }

            // Draw point
            ctx.fillStyle = pointColor;
            ctx.beginPath();
            ctx.arc(x, y, pointSize, 0, 2 * Math.PI);
            ctx.fill();

            // Draw white border
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    });

    // Draw angles if corrections are needed
    if (formFeedback && formFeedback.angle_corrections) {
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = '#FFFF00';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;

        formFeedback.angle_corrections.forEach((correction, i) => {
            // Position angle text near affected joint
            const y = 30 + i * 25;
            const text = `${correction.joint}: ${correction.current_angle}°`;

            ctx.strokeText(text, 10, y);
            ctx.fillText(text, 10, y);
        });
    }
}

/**
 * Get joint name from keypoint index
 */
function getJointName(index) {
    const jointMap = {
        [MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER]: 'shoulder',
        [MEDIAPIPE_KEYPOINTS.RIGHT_SHOULDER]: 'shoulder',
        [MEDIAPIPE_KEYPOINTS.LEFT_ELBOW]: 'elbow',
        [MEDIAPIPE_KEYPOINTS.RIGHT_ELBOW]: 'elbow',
        [MEDIAPIPE_KEYPOINTS.LEFT_WRIST]: 'wrist',
        [MEDIAPIPE_KEYPOINTS.RIGHT_WRIST]: 'wrist',
        [MEDIAPIPE_KEYPOINTS.LEFT_HIP]: 'hip',
        [MEDIAPIPE_KEYPOINTS.RIGHT_HIP]: 'hip',
        [MEDIAPIPE_KEYPOINTS.LEFT_KNEE]: 'knee',
        [MEDIAPIPE_KEYPOINTS.RIGHT_KNEE]: 'knee',
        [MEDIAPIPE_KEYPOINTS.LEFT_ANKLE]: 'ankle',
        [MEDIAPIPE_KEYPOINTS.RIGHT_ANKLE]: 'ankle',
    };

    return jointMap[index] || 'unknown';
}
