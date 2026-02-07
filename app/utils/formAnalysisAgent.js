import {
    EXERCISE_ANGLES,
    SAFETY_THRESHOLDS,
    MEDIAPIPE_KEYPOINTS,
    EXERCISE_PATTERNS
} from './angleRanges.js';

/**
 * Calculate angle between three points (in degrees)
 * @param {Object} pointA - First point {x, y}
 * @param {Object} pointB - Vertex point {x, y}
 * @param {Object} pointC - Third point {x, y}
 * @returns {number} Angle in degrees
 */
export function calculateAngle(pointA, pointB, pointC) {
    // Vector from B to A
    const vectorBA = {
        x: pointA.x - pointB.x,
        y: pointA.y - pointB.y
    };

    // Vector from B to C
    const vectorBC = {
        x: pointC.x - pointB.x,
        y: pointC.y - pointB.y
    };

    // Calculate dot product
    const dotProduct = vectorBA.x * vectorBC.x + vectorBA.y * vectorBC.y;

    // Calculate magnitudes
    const magnitudeBA = Math.sqrt(vectorBA.x ** 2 + vectorBA.y ** 2);
    const magnitudeBC = Math.sqrt(vectorBC.x ** 2 + vectorBC.y ** 2);

    // Calculate angle in radians
    const angleRad = Math.acos(dotProduct / (magnitudeBA * magnitudeBC));

    // Convert to degrees
    const angleDeg = (angleRad * 180) / Math.PI;

    return angleDeg;
}

/**
 * Calculate distance between two points
 */
function distance(p1, p2) {
    return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
}

/**
 * Detect exercise type from keypoint patterns
 * @param {Array} keypoints - Array of keypoint objects with x, y, confidence
 * @returns {string} Detected exercise name
 */
export function detectExercise(keypoints) {
    // Get key positions
    const leftShoulder = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER];
    const rightShoulder = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_SHOULDER];
    const leftHip = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];
    const rightHip = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_HIP];
    const leftKnee = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_KNEE];
    const rightKnee = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_KNEE];
    const leftWrist = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_WRIST];
    const rightWrist = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_WRIST];
    const leftElbow = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_ELBOW];

    // Check confidence
    if (!leftShoulder || !rightShoulder || !leftHip || leftShoulder.visibility < 0.5) {
        return 'unknown';
    }

    // Average shoulder and hip Y positions
    const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const hipY = (leftHip.y + rightHip.y) / 2;
    const kneeY = leftKnee ? leftKnee.y : 0;

    // Check if person is horizontal (plank/pushup)
    const isHorizontal = Math.abs(shoulderY - hipY) < 0.15;

    // Check if hands are on ground (pushup pattern)
    const wristY = leftWrist ? leftWrist.y : 0;
    const handsLow = wristY > shoulderY;

    // Check if hands are above head (pullup pattern)
    const handsHigh = wristY < shoulderY - 0.2;

    // Detect exercise
    if (isHorizontal && handsLow && leftElbow) {
        return 'pushup';
    } else if (handsHigh && leftElbow) {
        return 'pullup';
    } else if (leftKnee && Math.abs(kneeY - hipY) < 0.3) {
        // Knees and hips at similar height - could be squat or deadlift
        const hipKneeAngle = leftKnee ? calculateAngle(leftShoulder, leftHip, leftKnee) : 180;

        if (hipKneeAngle < 120) {
            // Check if holding weight (hands below hips)
            if (leftWrist && leftWrist.y > hipY) {
                return 'deadlift';
            }
            return 'squat';
        }
    }

    return 'unknown';
}

/**
 * Detect movement phase (concentric, eccentric, isometric)
 */
function detectPhase(currentKeypoints, previousKeypoints) {
    if (!previousKeypoints) return 'isometric';

    const currentHip = currentKeypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];
    const previousHip = previousKeypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];

    if (!currentHip || !previousHip) return 'isometric';

    const movement = currentHip.y - previousHip.y;

    if (Math.abs(movement) < 0.01) return 'isometric';
    if (movement > 0) return 'concentric'; // Moving down (lowering)
    return 'eccentric'; // Moving up (lifting)
}

/**
 * Analyze squat form
 */
export function analyzeSquat(keypoints, previousKeypoints = null) {
    const mistakes = [];
    const angleCorrections = [];
    const risks = [];
    let stopWarning = false;

    // Get keypoints
    const leftHip = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];
    const rightHip = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_HIP];
    const leftKnee = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_KNEE];
    const rightKnee = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_KNEE];
    const leftAnkle = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_ANKLE];
    const rightAnkle = keypoints[MEDIAPIPE_KEYPOINTS.RIGHT_ANKLE];
    const leftShoulder = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER];

    if (!leftHip || !leftKnee || !leftAnkle || !leftShoulder) {
        return { mistakes: [{ error: 'Cannot see full body', severity: 'high', affected_joints: [] }], angleCorrections: [], risks: ['Incomplete visibility'], stopWarning: false };
    }

    // Calculate angles
    const hipAngle = calculateAngle(leftShoulder, leftHip, leftKnee);
    const kneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);

    // Detect phase
    const phase = detectPhase(keypoints, previousKeypoints);
    const refAngles = phase === 'concentric' ? EXERCISE_ANGLES.squat.concentric : EXERCISE_ANGLES.squat.eccentric;

    // Check knee angle (depth)
    if (kneeAngle > 110) {
        mistakes.push({
            error: 'Squat depth too shallow',
            severity: 'medium',
            affected_joints: ['knee', 'hip']
        });
        angleCorrections.push({
            joint: 'knee',
            current_angle: Math.round(kneeAngle),
            ideal_range: [refAngles.knee.min, refAngles.knee.max],
            correction: 'Descend deeper until thighs are at least parallel to ground (90° knee angle)'
        });
    }

    // Check for knee valgus (knees caving in) - compare left and right knee positions
    if (rightKnee) {
        const kneeDistance = Math.abs(leftKnee.x - rightKnee.x);
        const ankleDistance = Math.abs(leftAnkle.x - rightAnkle.x);

        if (kneeDistance < ankleDistance * 0.8) {
            const severity = kneeDistance < ankleDistance * 0.65 ? 'high' : 'medium';
            mistakes.push({
                error: 'Knees caving inward (knee valgus)',
                severity,
                affected_joints: ['knee']
            });
            risks.push('Knee injury risk from valgus collapse');

            if (severity === 'high') {
                stopWarning = true;
            }

            angleCorrections.push({
                joint: 'knee',
                current_angle: 'valgus',
                ideal_range: ['neutral', 'neutral'],
                correction: 'Push knees outward to track over toes. Imagine spreading the floor apart with your feet.'
            });
        }
    }

    // Check torso angle
    const torsoAngle = 90 - Math.abs(leftShoulder.y - leftHip.y) * 100;
    if (torsoAngle > 80) {
        mistakes.push({
            error: 'Excessive forward lean',
            severity: 'medium',
            affected_joints: ['spine', 'hip']
        });
        risks.push('Lower back strain from excessive forward lean');
        angleCorrections.push({
            joint: 'torso',
            current_angle: Math.round(torsoAngle),
            ideal_range: [45, 70],
            correction: 'Keep chest up and maintain a more upright torso position'
        });
    }

    // Check symmetry
    if (rightHip && rightKnee && rightAnkle) {
        const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);
        const asymmetry = Math.abs(kneeAngle - rightKneeAngle);

        if (asymmetry > SAFETY_THRESHOLDS.bilateral_asymmetry.warning) {
            mistakes.push({
                error: 'Asymmetric movement pattern',
                severity: asymmetry > SAFETY_THRESHOLDS.bilateral_asymmetry.danger ? 'high' : 'medium',
                affected_joints: ['hip', 'knee']
            });
            risks.push('Imbalance may lead to injury');
        }
    }

    const detectedPhase = phase;
    const finalRecommendation = stopWarning ? 'stop' : (mistakes.filter(m => m.severity === 'high').length > 0 ? 'modify' : 'continue');

    return {
        mistakes,
        angle_corrections: angleCorrections,
        risks,
        stop_warning: stopWarning,
        detected_phase: detectedPhase,
        final_recommendation: finalRecommendation
    };
}

/**
 * Analyze pushup form
 */
export function analyzePushup(keypoints, previousKeypoints = null) {
    const mistakes = [];
    const angleCorrections = [];
    const risks = [];
    let stopWarning = false;

    const leftShoulder = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER];
    const leftElbow = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_ELBOW];
    const leftWrist = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_WRIST];
    const leftHip = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];
    const leftKnee = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_KNEE];

    if (!leftShoulder || !leftElbow || !leftWrist || !leftHip) {
        return { mistakes: [{ error: 'Cannot see full body', severity: 'high', affected_joints: [] }], angle_corrections: [], risks: ['Incomplete visibility'], stop_warning: false, detected_phase: 'unknown', final_recommendation: 'stop' };
    }

    // Calculate elbow angle
    const elbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);

    // Detect phase
    const phase = detectPhase(keypoints, previousKeypoints);

    // Check elbow flare (shoulder-elbow-wrist angle from above)
    const shoulderElbowDistance = distance(leftShoulder, leftElbow);
    const elbowFlare = Math.abs(leftElbow.x - leftShoulder.x) / shoulderElbowDistance;

    if (elbowFlare > 0.7) {
        mistakes.push({
            error: 'Elbows flaring out too much',
            severity: 'medium',
            affected_joints: ['elbow', 'shoulder']
        });
        angleCorrections.push({
            joint: 'elbow',
            current_angle: 'flared',
            ideal_range: ['30°', '45°'],
            correction: 'Keep elbows closer to body at 30-45° angle. Imagine squeezing oranges in armpits.'
        });
        risks.push('Shoulder impingement risk');
    }

    // Check body alignment (plank position)
    if (leftKnee) {
        const shoulderHipKnee = calculateAngle(leftShoulder, leftHip, leftKnee);
        if (shoulderHipKnee < 160) {
            mistakes.push({
                error: 'Hips sagging',
                severity: 'high',
                affected_joints: ['core', 'spine']
            });
            risks.push('Lower back strain');
            angleCorrections.push({
                joint: 'hip',
                current_angle: Math.round(shoulderHipKnee),
                ideal_range: [165, 180],
                correction: 'Engage core and maintain straight body line from shoulders to knees'
            });
        }
    }

    // Check depth
    if (phase === 'concentric' && elbowAngle > 110) {
        mistakes.push({
            error: 'Insufficient depth',
            severity: 'low',
            affected_joints: ['elbow']
        });
        angleCorrections.push({
            joint: 'elbow',
            current_angle: Math.round(elbowAngle),
            ideal_range: [45, 90],
            correction: 'Lower chest closer to ground (elbow at 70° or less)'
        });
    }

    const finalRecommendation = stopWarning ? 'stop' : (mistakes.filter(m => m.severity === 'high').length > 0 ? 'modify' : 'continue');

    return {
        mistakes,
        angle_corrections: angleCorrections,
        risks,
        stop_warning: stopWarning,
        detected_phase: phase,
        final_recommendation: finalRecommendation
    };
}

/**
 * Analyze deadlift form
 */
export function analyzeDeadlift(keypoints, previousKeypoints = null) {
    const mistakes = [];
    const angleCorrections = [];
    const risks = [];
    let stopWarning = false;

    const leftShoulder = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER];
    const leftHip = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];
    const leftKnee = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_KNEE];
    const leftAnkle = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_ANKLE];
    const nose = keypoints[MEDIAPIPE_KEYPOINTS.NOSE];

    if (!leftShoulder || !leftHip || !leftKnee || !leftAnkle) {
        return { mistakes: [{ error: 'Cannot see full body', severity: 'high', affected_joints: [] }], angle_corrections: [], risks: ['Incomplete visibility'], stop_warning: false, detected_phase: 'unknown', final_recommendation: 'stop' };
    }

    // Calculate angles
    const hipAngle = calculateAngle(leftShoulder, leftHip, leftKnee);
    const kneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);

    const phase = detectPhase(keypoints, previousKeypoints);

    // Check for rounded back (spine angle)
    // Approximate spine angle using shoulder-hip-knee
    if (nose && leftShoulder) {
        const spineAngle = calculateAngle(nose, leftShoulder, leftHip);

        if (spineAngle < 150) {
            const severity = spineAngle < 140 ? 'high' : 'medium';
            mistakes.push({
                error: 'Rounded back detected',
                severity,
                affected_joints: ['spine']
            });
            risks.push('SERIOUS: Disc injury risk from spinal flexion');
            stopWarning = severity === 'high';

            angleCorrections.push({
                joint: 'spine',
                current_angle: Math.round(spineAngle),
                ideal_range: [165, 180],
                correction: 'RESET POSITION! Keep back straight, chest proud, and shoulders pulled back'
            });
        }
    }

    // Check starting position - hips should not be too high or too low
    if (phase === 'concentric' && hipAngle < 60) {
        mistakes.push({
            error: 'Hips starting too low (squatting the deadlift)',
            severity: 'medium',
            affected_joints: ['hip']
        });
        angleCorrections.push({
            joint: 'hip',
            current_angle: Math.round(hipAngle),
            ideal_range: [70, 110],
            correction: 'Raise hips slightly. This is a hip hinge, not a squat.'
        });
    }

    // Check lockout
    if (phase === 'eccentric') {
        if (hipAngle < 160) {
            mistakes.push({
                error: 'Incomplete hip extension at lockout',
                severity: 'low',
                affected_joints: ['hip']
            });
            angleCorrections.push({
                joint: 'hip',
                current_angle: Math.round(hipAngle),
                ideal_range: [165, 180],
                correction: 'Fully extend hips at the top. Drive them forward.'
            });
        }
    }

    const finalRecommendation = stopWarning ? 'stop' : (mistakes.filter(m => m.severity === 'high').length > 0 ? 'modify' : 'continue');

    return {
        mistakes,
        angle_corrections: angleCorrections,
        risks,
        stop_warning: stopWarning,
        detected_phase: phase,
        final_recommendation: finalRecommendation
    };
}

/**
 * Analyze pullup form
 */
export function analyzePullup(keypoints, previousKeypoints = null) {
    const mistakes = [];
    const angleCorrections = [];
    const risks = [];
    let stopWarning = false;

    const leftShoulder = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_SHOULDER];
    const leftElbow = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_ELBOW];
    const leftWrist = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_WRIST];
    const leftHip = keypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];

    if (!leftShoulder || !leftElbow || !leftWrist) {
        return { mistakes: [{ error: 'Cannot see upper body', severity: 'high', affected_joints: [] }], angle_corrections: [], risks: ['Incomplete visibility'], stop_warning: false, detected_phase: 'unknown', final_recommendation: 'stop' };
    }

    const elbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    const phase = detectPhase(keypoints, previousKeypoints);

    // Check ROM
    if (phase === 'eccentric' && elbowAngle > 100) {
        mistakes.push({
            error: 'Incomplete range of motion',
            severity: 'medium',
            affected_joints: ['elbow', 'shoulder']
        });
        angleCorrections.push({
            joint: 'elbow',
            current_angle: Math.round(elbowAngle),
            ideal_range: [45, 90],
            correction: 'Pull higher - chin should clear the bar'
        });
    }

    // Check for kipping/swinging
    if (leftHip && previousKeypoints) {
        const prevHip = previousKeypoints[MEDIAPIPE_KEYPOINTS.LEFT_HIP];
        if (prevHip) {
            const hipMovement = Math.abs(leftHip.x - prevHip.x);
            if (hipMovement > 0.1) {
                mistakes.push({
                    error: 'Excessive swinging/kipping',
                    severity: 'low',
                    affected_joints: ['core']
                });
                angleCorrections.push({
                    joint: 'core',
                    current_angle: 'unstable',
                    ideal_range: ['stable', 'stable'],
                    correction: 'Control the movement - engage core to minimize swing'
                });
            }
        }
    }

    const finalRecommendation = stopWarning ? 'stop' : (mistakes.filter(m => m.severity === 'high').length > 0 ? 'modify' : 'continue');

    return {
        mistakes,
        angle_corrections: angleCorrections,
        risks,
        stop_warning: stopWarning,
        detected_phase: phase,
        final_recommendation: finalRecommendation
    };
}

/**
 * Main form analysis function
 */
export function analyzeForm(keypoints, previousKeypoints = null) {
    // Detect exercise
    const exercise = detectExercise(keypoints);

    if (exercise === 'unknown') {
        return {
            exercise: 'unknown',
            detected_phase: 'unknown',
            mistakes: [{ error: 'Cannot detect exercise. Please ensure full body is visible.', severity: 'high', affected_joints: [] }],
            angle_corrections: [],
            risks: [],
            stop_warning: false,
            final_recommendation: 'stop'
        };
    }

    // Call specific analyzer
    let analysis;
    switch (exercise) {
        case 'squat':
            analysis = analyzeSquat(keypoints, previousKeypoints);
            break;
        case 'pushup':
            analysis = analyzePushup(keypoints, previousKeypoints);
            break;
        case 'deadlift':
            analysis = analyzeDeadlift(keypoints, previousKeypoints);
            break;
        case 'pullup':
            analysis = analyzePullup(keypoints, previousKeypoints);
            break;
        default:
            analysis = {
                mistakes: [],
                angle_corrections: [],
                risks: [],
                stop_warning: false,
                detected_phase: 'unknown',
                final_recommendation: 'continue'
            };
    }

    return {
        exercise,
        ...analysis
    };
}
