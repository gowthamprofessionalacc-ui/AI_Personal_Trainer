import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create or get chat session
export const getOrCreateSession = mutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        // Find existing session for today
        const existing = await ctx.db
            .query("chatSessions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .first();

        // If session exists and is from today, return it
        if (existing) {
            const today = new Date().setHours(0, 0, 0, 0);
            if (existing.createdAt >= today) {
                return existing._id;
            }
        }

        // Create new session
        return await ctx.db.insert("chatSessions", {
            userId: args.userId,
            messages: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });
    },
});

// Add message to chat
export const addMessage = mutation({
    args: {
        sessionId: v.id("chatSessions"),
        role: v.string(),
        content: v.string(),
        agents: v.optional(v.array(v.string())),
        protocol: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { sessionId, ...messageData } = args;

        const session = await ctx.db.get(sessionId);
        if (!session) {
            throw new Error("Session not found");
        }

        const newMessage = {
            ...messageData,
            timestamp: Date.now(),
        };

        const updatedMessages = [...session.messages, newMessage];

        await ctx.db.patch(sessionId, {
            messages: updatedMessages,
            updatedAt: Date.now(),
        });

        return newMessage;
    },
});

// Get chat history
export const getChatHistory = query({
    args: {
        userId: v.id("users"),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const sessions = await ctx.db
            .query("chatSessions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .take(args.limit || 10);

        return sessions;
    },
});

// Get current session messages
export const getCurrentMessages = query({
    args: {
        sessionId: v.id("chatSessions"),
    },
    handler: async (ctx, args) => {
        const session = await ctx.db.get(args.sessionId);
        return session?.messages || [];
    },
});

// Get latest session for user
export const getLatestSession = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const session = await ctx.db
            .query("chatSessions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .first();

        return session || null;
    },
});

// Clear chat history
export const clearHistory = mutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const sessions = await ctx.db
            .query("chatSessions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const session of sessions) {
            await ctx.db.delete(session._id);
        }

        return { success: true, deleted: sessions.length };
    },
});
