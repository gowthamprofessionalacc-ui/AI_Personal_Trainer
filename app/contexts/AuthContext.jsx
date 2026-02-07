'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [sessionToken, setSessionToken] = useState(null);

    // Convex mutations
    const signupMutation = useMutation(api.auth.signup);
    const loginMutation = useMutation(api.auth.login);
    const logoutMutation = useMutation(api.auth.logout);
    const updateProfileMutation = useMutation(api.profiles.updateProfile);

    // Convex queries
    const currentUser = useQuery(
        api.auth.getCurrentUser,
        sessionToken ? { token: sessionToken } : "skip"
    );
    const userProfile = useQuery(
        api.profiles.getProfile,
        user?.id ? { userId: user.id } : "skip"
    );

    // Load session from localStorage on mount
    useEffect(() => {
        const storedSession = localStorage.getItem('pt_master_session');
        if (storedSession) {
            try {
                const session = JSON.parse(storedSession);
                if (session.expiresAt && session.expiresAt > Date.now()) {
                    setSessionToken(session.token);
                } else {
                    localStorage.removeItem('pt_master_session');
                }
            } catch (error) {
                console.error('Error loading session:', error);
            }
        }
        setLoading(false);
    }, []);

    // Update user when currentUser changes
    useEffect(() => {
        if (currentUser !== undefined) {
            if (currentUser) {
                setUser(currentUser);
                setIsAuthenticated(true);
            } else if (sessionToken && !loading) {
                console.log('Session invalid, logging out');
                setSessionToken(null);
                localStorage.removeItem('pt_master_session');
                setIsAuthenticated(false);
            }
        }
    }, [currentUser, sessionToken, loading]);

    // Update profile when userProfile changes
    useEffect(() => {
        if (userProfile) {
            setProfile(userProfile);
        }
    }, [userProfile]);

    const login = async (username, password, rememberMe = false) => {
        try {
            console.log('Attempting login...', username);
            const result = await loginMutation({ username, password });
            console.log('Login result:', result);

            if (!result) {
                throw new Error('Login failed - no result');
            }

            const session = {
                token: result.token,
                expiresAt: result.expiresAt,
            };
            localStorage.setItem('pt_master_session', JSON.stringify(session));

            setSessionToken(result.token);
            setUser({
                id: result.userId,
                username: result.username,
                email: result.email,
                name: result.name,
            });
            setIsAuthenticated(true);

            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            // User-friendly error messages
            let errorMessage = 'Login failed. Please try again.';
            if (error.message?.includes('Invalid credentials')) {
                errorMessage = 'Invalid username or password. Please check and try again.';
            } else if (error.message?.includes('not found') || error.message?.includes('No user')) {
                errorMessage = 'Account not found. Please check your username or sign up.';
            } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
                errorMessage = 'Connection error. Please check your internet and try again.';
            }
            return { success: false, error: errorMessage };
        }
    };

    const signup = async (signupData) => {
        try {
            console.log('Attempting signup...', signupData.username);
            const result = await signupMutation({
                username: signupData.username,
                password: signupData.password,
                email: signupData.email || '',
                name: signupData.name || signupData.username,
            });
            console.log('Signup result:', result);

            if (!result) {
                throw new Error('Signup failed');
            }

            const session = {
                token: result.token,
                expiresAt: result.expiresAt,
            };
            localStorage.setItem('pt_master_session', JSON.stringify(session));

            setSessionToken(result.token);
            setUser({
                id: result.userId,
                username: result.username,
                email: result.email,
                name: result.name,
            });
            setIsAuthenticated(true);

            return { success: true };
        } catch (error) {
            console.error('Signup error:', error);
            // User-friendly error messages
            let errorMessage = 'Signup failed. Please try again.';
            if (error.message?.includes('already exists') || error.message?.includes('Username already')) {
                errorMessage = 'This username is already taken. Please choose a different one.';
            } else if (error.message?.includes('email')) {
                errorMessage = 'Invalid email address. Please check and try again.';
            } else if (error.message?.includes('password')) {
                errorMessage = 'Password is too weak. Please use a stronger password.';
            } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
                errorMessage = 'Connection error. Please check your internet and try again.';
            }
            return { success: false, error: errorMessage };
        }
    };

    const logout = async () => {
        try {
            if (sessionToken) {
                await logoutMutation({ token: sessionToken });
            }

            setUser(null);
            setProfile(null);
            setIsAuthenticated(false);
            setSessionToken(null);
            localStorage.removeItem('pt_master_session');

            window.location.href = '/login';
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const updateProfile = async (newProfile) => {
        console.log('=== UPDATE PROFILE CALLED ===');
        console.log('User ID:', user?.id);
        console.log('New Profile Data:', newProfile);

        if (user?.id) {
            try {
                // Filter out Convex internal fields
                const { _id, _creationTime, userId, updatedAt, ...profileData } = newProfile;

                console.log('Filtered Profile Data:', profileData);
                console.log('Calling Convex updateProfileMutation...');

                const result = await updateProfileMutation({
                    userId: user.id,
                    ...profileData,
                });
                console.log('Convex mutation SUCCESS! Result:', result);
                setProfile(newProfile);
                console.log('✅ Profile updated successfully');
            } catch (error) {
                console.error('❌ Error updating profile:', error);
                console.error('Error details:', error.message);
            }
        } else {
            console.error('Cannot update profile: No user ID');
        }
    };

    const value = {
        user,
        profile,
        loading,
        isAuthenticated,
        login,
        signup,
        logout,
        updateProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
