import { query } from "./_generated/server";
import { v } from "convex/values";

// Test function to check profile updates
export const testProfileUpdate = query({
    args: {
        username: v.string(),
    },
    handler: async (ctx, args) => {
        // Find user by username
        const user = await ctx.db
            .query("users")
            .withIndex("by_username", (q) => q.eq("username", args.username))
            .first();

        if (!user) {
            return { error: "User not found" };
        }

        // Get profile
        const profile = await ctx.db
            .query("profiles")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .first();

        return {
            user: {
                id: user._id,
                username: user.username,
                name: user.name,
                email: user.email,
            },
            profile: profile || null,
            hasProfile: !!profile,
        };
    },
});
