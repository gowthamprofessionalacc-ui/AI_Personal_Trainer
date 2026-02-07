import { NextResponse } from 'next/server';
import { clearSession } from '../mockDatabase';

/**
 * Logout API Route
 * POST /api/auth/logout
 */
export async function POST(request) {
    try {
        // Clear session
        clearSession();

        return NextResponse.json({
            success: true,
            message: 'Logged out successfully'
        });

    } catch (error) {
        console.error('Logout error:', error);
        return NextResponse.json({
            success: false,
            error: 'Logout failed'
        }, { status: 500 });
    }
}
