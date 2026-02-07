import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get user profile
export const getProfile = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const profile = await ctx.db
            .query("profiles")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .first();

        if (!profile) return null;

        // Get user name
        const user = await ctx.db.get(args.userId);

        return {
            ...profile,
            name: user?.name || user?.username || "",
        };
    },
});

// Update profile
export const updateProfile = mutation({
    args: {
        userId: v.id("users"),
        name: v.optional(v.string()), // Add name to args
        age: v.optional(v.number()),
        weight_kg: v.optional(v.number()),
        height_cm: v.optional(v.number()),
        gender: v.optional(v.string()),
        goal: v.optional(v.string()),
        experience: v.optional(v.string()),
        training_days: v.optional(v.number()),
        session_duration: v.optional(v.number()),
        injuries: v.optional(v.array(v.string())),
        sport: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { userId, name, ...profileData } = args;

        // Update user name if provided
        if (name) {
            await ctx.db.patch(userId, { name });
        }

        // Find existing profile
        const existing = await ctx.db
            .query("profiles")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (existing) {
            // Update existing profile
            await ctx.db.patch(existing._id, {
                ...profileData,
                updatedAt: Date.now(),
            });
            return existing._id;
        } else {
            // Create new profile
            return await ctx.db.insert("profiles", {
                userId,
                ...profileData,
                updatedAt: Date.now(),
            });
        }
    },
});
