/**
 * Authentication Helper Functions
 */

/**
 * Simple password hashing (PLACEHOLDER - use bcrypt in production)
 */
export function hashPassword(password) {
    // This is NOT secure - just a placeholder
    // In production, use bcrypt or similar
    return password; // Return as-is for now
}

/**
 * Validate username
 */
export function validateUsername(username) {
    const errors = [];

    if (!username || username.trim() === '') {
        errors.push('Username is required');
    } else if (username.length < 3) {
        errors.push('Username must be at least 3 characters');
    } else if (username.length > 20) {
        errors.push('Username must be less than 20 characters');
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errors.push('Username can only contain letters, numbers, and underscores');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate password
 */
export function validatePassword(password) {
    const errors = [];

    if (!password || password.trim() === '') {
        errors.push('Password is required');
    } else if (password.length < 6) {
        errors.push('Password must be at least 6 characters');
    } else if (password.length > 50) {
        errors.push('Password must be less than 50 characters');
    }

    // Optional: Add more strict password requirements
    // if (!/[A-Z]/.test(password)) {
    //   errors.push('Password must contain at least one uppercase letter');
    // }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate email
 */
export function validateEmail(email) {
    const errors = [];

    if (!email || email.trim() === '') {
        // Email is optional
        return { valid: true, errors: [] };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        errors.push('Invalid email format');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate full registration data
 */
export function validateRegistration(data) {
    const errors = [];

    // Validate username
    const usernameValidation = validateUsername(data.username);
    if (!usernameValidation.valid) {
        errors.push(...usernameValidation.errors);
    }

    // Validate password
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.valid) {
        errors.push(...passwordValidation.errors);
    }

    // Validate password confirmation
    if (data.password !== data.confirmPassword) {
        errors.push('Passwords do not match');
    }

    // Validate email if provided
    if (data.email) {
        const emailValidation = validateEmail(data.email);
        if (!emailValidation.valid) {
            errors.push(...emailValidation.errors);
        }
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Generate session token
 */
export function generateSessionToken() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
}

/**
 * Sanitize user data (remove password before sending to client)
 */
export function sanitizeUser(user) {
    if (!user) return null;

    const { password, ...sanitized } = user;
    return sanitized;
}
