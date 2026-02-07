import { NextResponse } from 'next/server';
import { analyzeForm } from '../../utils/formAnalysisAgent';

/**
 * Form Analysis API Endpoint
 * Receives pose keypoints and returns form analysis
 */
export async function POST(request) {
    try {
        const { keypoints, previousKeypoints, userId, sessionId } = await request.json();

        // Validate input
        if (!keypoints || !Array.isArray(keypoints)) {
            return NextResponse.json({
                error: 'Invalid keypoints data'
            }, { status: 400 });
        }

        // Analyze form
        const analysis = analyzeForm(keypoints, previousKeypoints);

        // Add metadata
        const response = {
            ...analysis,
            timestamp: new Date().toISOString(),
            session_id: sessionId,
            user_id: userId
        };

        return NextResponse.json(response);

    } catch (error) {
        console.error('Form Analysis Error:', error);
        return NextResponse.json({
            exercise: 'error',
            detected_phase: 'unknown',
            mistakes: [{
                error: `Analysis failed: ${error.message}`,
                severity: 'high',
                affected_joints: []
            }],
            angle_corrections: [],
            risks: ['System error'],
            stop_warning: true,
            final_recommendation: 'stop'
        }, { status: 500 });
    }
}

/**
 * GET endpoint for testing
 */
export async function GET() {
    return NextResponse.json({
        status: 'Form Analysis API is running',
        endpoints: {
            POST: '/api/form-analysis',
            description: 'Send pose keypoints for form analysis'
        },
        expected_input: {
            keypoints: 'Array of 33 MediaPipe pose landmarks',
            previousKeypoints: 'Optional: Previous frame keypoints',
            userId: 'Optional: User identifier',
            sessionId: 'Optional: Session identifier'
        }
    });
}
