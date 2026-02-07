import { NextResponse } from 'next/server';
import { createUser, createSession } from '../mockDatabase';
import { validateRegistration, sanitizeUser } from '../../../utils/authHelpers';

/**
 * Signup API Route
 * POST /api/auth/signup
 */
export async function POST(request) {
    try {
        const data = await request.json();

        // Validate registration data
        const validation = validateRegistration(data);

        if (!validation.valid) {
            return NextResponse.json({
                success: false,
                errors: validation.errors
            }, { status: 400 });
        }

        // Create user
        try {
            const user = createUser({
                username: data.username,
                password: data.password, // In real app, hash this
                email: data.email || '',
                name: data.name || data.username
            });

            // Create session
            const session = createSession(user.id);

            // Return sanitized user data
            const sanitized = sanitizeUser(user);

            return NextResponse.json({
                success: true,
                user: sanitized,
                session: {
                    token: session.token,
                    expiresAt: session.expiresAt
                }
            });

        } catch (error) {
            if (error.message === 'Username already exists') {
                return NextResponse.json({
                    success: false,
                    errors: ['Username already exists']
                }, { status: 409 });
            }
            throw error;
        }

    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json({
            success: false,
            errors: ['Signup failed']
        }, { status: 500 });
    }
}
