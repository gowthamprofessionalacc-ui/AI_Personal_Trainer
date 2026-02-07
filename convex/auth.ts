import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Signup - Create new user
export const signup = mutation({
    args: {
        username: v.string(),
        password: v.string(),
        email: v.optional(v.string()),
        name: v.string(),
    },
    handler: async (ctx, args) => {
        // Check if username already exists
        const existing = await ctx.db
            .query("users")
            .withIndex("by_username", (q) => q.eq("username", args.username))
            .first();

        if (existing) {
            throw new Error("Username already exists");
        }

        // Create user
        const userId = await ctx.db.insert("users", {
            username: args.username,
            password: args.password, // In production, hash this before sending from client
            email: args.email,
            name: args.name,
            createdAt: Date.now(),
        });

        // Create session
        const token = `session_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
        const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

        await ctx.db.insert("sessions", {
            userId,
            token,
            expiresAt,
        });

        // Create empty profile
        await ctx.db.insert("profiles", {
            userId,
            updatedAt: Date.now(),
        });

        // Return user without password
        return {
            userId,
            username: args.username,
            email: args.email,
            name: args.name,
            token,
            expiresAt,
        };
    },
});

// Login - Validate credentials
export const login = mutation({
    args: {
        username: v.string(),
        password: v.string(),
    },
    handler: async (ctx, args) => {
        // Find user
        const user = await ctx.db
            .query("users")
            .withIndex("by_username", (q) => q.eq("username", args.username))
            .first();

        if (!user) {
            throw new Error("Invalid credentials");
        }

        // Validate password (in production, use bcrypt)
        if (user.password !== args.password) {
            throw new Error("Invalid credentials");
        }

        // Create session
        const token = `session_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
        const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

        await ctx.db.insert("sessions", {
            userId: user._id,
            token,
            expiresAt,
        });

        // Return user without password
        return {
            userId: user._id,
            username: user.username,
            email: user.email,
            name: user.name,
            token,
            expiresAt,
        };
    },
});

// Get current user by token
export const getCurrentUser = query({
    args: {
        token: v.string(),
    },
    handler: async (ctx, args) => {
        // Find session
        const session = await ctx.db
            .query("sessions")
            .withIndex("by_token", (q) => q.eq("token", args.token))
            .first();

        if (!session) {
            return null;
        }

        // Check if expired
        if (session.expiresAt < Date.now()) {
            // Can't delete in a query, just return null
            return null;
        }

        // Get user
        const user = await ctx.db.get(session.userId);
        if (!user) {
            return null;
        }

        // Return user without password
        return {
            id: user._id,
            username: user.username,
            email: user.email,
            name: user.name,
        };
    },
});

// Logout - Delete session
export const logout = mutation({
    args: {
        token: v.string(),
    },
    handler: async (ctx, args) => {
        const session = await ctx.db
            .query("sessions")
            .withIndex("by_token", (q) => q.eq("token", args.token))
            .first();

        if (session) {
            await ctx.db.delete(session._id);
        }

        return { success: true };
    },
});
