/**
 * Mock Database using in-memory storage (server-side)
 * This is a placeholder - will be replaced with real backend
 */

// In-memory storage (server-side)
let users = [];
let sessions = new Map();
let profiles = new Map();

/**
 * Get all users from storage
 */
export function getAllUsers() {
    return users;
}

/**
 * Save users to storage
 */
function saveUsers(newUsers) {
    users = newUsers;
}

/**
 * Get user by username
 */
export function getUserByUsername(username) {
    return users.find(u => u.username === username);
}

/**
 * Get user by ID
 */
export function getUserById(id) {
    return users.find(u => u.id === id);
}

/**
 * Check if username exists
 */
export function usernameExists(username) {
    return !!getUserByUsername(username);
}

/**
 * Create new user
 */
export function createUser(userData) {
    // Check if username already exists
    if (usernameExists(userData.username)) {
        throw new Error('Username already exists');
    }

    const newUser = {
        id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        username: userData.username,
        password: userData.password, // In real app, this would be hashed
        email: userData.email || '',
        name: userData.name || userData.username,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    users.push(newUser);

    return newUser;
}

/**
 * Validate user credentials
 */
export function validateCredentials(username, password) {
    const user = getUserByUsername(username);

    if (!user) {
        return { valid: false, error: 'User not found' };
    }

    // In real app, compare hashed passwords
    if (user.password !== password) {
        return { valid: false, error: 'Invalid password' };
    }

    return { valid: true, user };
}

/**
 * Create session
 */
export function createSession(userId) {
    const session = {
        userId,
        token: 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    };

    sessions.set(session.token, session);
    return session;
}

/**
 * Get session by token
 */
export function getSessionByToken(token) {
    const session = sessions.get(token);

    if (!session) return null;

    // Check if expired
    if (new Date(session.expiresAt) < new Date()) {
        sessions.delete(token);
        return null;
    }

    return session;
}

/**
 * Get current session (client-side only)
 */
export function getSession() {
    // This function is for client-side use only
    if (typeof window === 'undefined') return null;

    const sessionJson = localStorage.getItem('pt_master_session');
    if (!sessionJson) return null;

    const session = JSON.parse(sessionJson);

    // Check if expired
    if (new Date(session.expiresAt) < new Date()) {
        clearSession();
        return null;
    }

    return session;
}

/**
 * Clear session (client-side only)
 */
export function clearSession() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('pt_master_session');
}

/**
 * Get user profile (client-side only)
 */
export function getUserProfile(userId) {
    if (typeof window === 'undefined') {
        // Server-side: use in-memory storage
        return profiles.get(userId) || null;
    }

    // Client-side: use localStorage
    const profileKey = `pt_master_profile_${userId}`;
    const profileJson = localStorage.getItem(profileKey);
    return profileJson ? JSON.parse(profileJson) : null;
}

/**
 * Save user profile (works on both client and server)
 */
export function saveUserProfile(userId, profile) {
    if (typeof window === 'undefined') {
        // Server-side: use in-memory storage
        profiles.set(userId, profile);
    } else {
        // Client-side: use localStorage
        const profileKey = `pt_master_profile_${userId}`;
        localStorage.setItem(profileKey, JSON.stringify(profile));
    }
}

/**
 * Update user data
 */
export function updateUser(userId, updates) {
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        throw new Error('User not found');
    }

    users[userIndex] = {
        ...users[userIndex],
        ...updates,
        updatedAt: new Date().toISOString()
    };

    return users[userIndex];
}

/**
 * Delete user (for testing)
 */
export function deleteUser(userId) {
    users = users.filter(u => u.id !== userId);
    profiles.delete(userId);
}
