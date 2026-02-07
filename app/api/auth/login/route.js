import { NextResponse } from 'next/server';
import { validateCredentials, createSession } from '../mockDatabase';
import { sanitizeUser } from '../../../utils/authHelpers';

/**
 * Login API Route
 * POST /api/auth/login
 */
export async function POST(request) {
    try {
        const { username, password, rememberMe } = await request.json();

        // Validate input
        if (!username || !password) {
            return NextResponse.json({
                success: false,
                error: 'Username and password are required'
            }, { status: 400 });
        }

        // Validate credentials
        const result = validateCredentials(username, password);

        if (!result.valid) {
            return NextResponse.json({
                success: false,
                error: result.error || 'Invalid credentials'
            }, { status: 401 });
        }

        // Create session
        const session = createSession(result.user.id);

        // Return sanitized user data
        const sanitized = sanitizeUser(result.user);

        return NextResponse.json({
            success: true,
            user: sanitized,
            session: {
                token: session.token,
                expiresAt: session.expiresAt
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({
            success: false,
            error: 'Login failed'
        }, { status: 500 });
    }
}
