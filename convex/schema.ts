import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Users table
    users: defineTable({
        username: v.string(),
        password: v.string(), // Hashed
        email: v.optional(v.string()),
        name: v.string(),
        createdAt: v.number(),
    }).index("by_username", ["username"]),

    // User profiles
    profiles: defineTable({
        userId: v.id("users"),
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
        updatedAt: v.number(),
    }).index("by_user", ["userId"]),

    // Chat sessions
    chatSessions: defineTable({
        userId: v.id("users"),
        messages: v.array(v.object({
            role: v.string(),
            content: v.string(),
            timestamp: v.number(),
            agents: v.optional(v.array(v.string())),
            protocol: v.optional(v.string()),
        })),
        createdAt: v.number(),
        updatedAt: v.number(),
    }).index("by_user", ["userId"]),

    // Sessions for authentication
    sessions: defineTable({
        userId: v.id("users"),
        token: v.string(),
        expiresAt: v.number(),
    }).index("by_token", ["token"])
        .index("by_user", ["userId"]),

    // Form analysis history
    formAnalysis: defineTable({
        userId: v.id("users"),
        exercise: v.string(),
        timestamp: v.number(),
        analysis: v.any(), // Stores the full analysis object
        mistakes: v.optional(v.array(v.any())),
        recommendations: v.optional(v.string()),
    }).index("by_user", ["userId"])
        .index("by_exercise", ["exercise"]),
});
