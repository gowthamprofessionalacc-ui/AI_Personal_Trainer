import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Save form analysis result
export const saveAnalysis = mutation({
    args: {
        userId: v.id("users"),
        exercise: v.string(),
        analysis: v.any(),
        mistakes: v.optional(v.array(v.any())),
        recommendations: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        return await ctx.db.insert("formAnalysis", {
            userId: args.userId,
            exercise: args.exercise,
            timestamp: Date.now(),
            analysis: args.analysis,
            mistakes: args.mistakes,
            recommendations: args.recommendations,
        });
    },
});

// Get analysis history for a user
export const getAnalysisHistory = query({
    args: {
        userId: v.id("users"),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const analyses = await ctx.db
            .query("formAnalysis")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .take(args.limit || 20);

        return analyses;
    },
});

// Get analyses for specific exercise
export const getAnalysisByExercise = query({
    args: {
        userId: v.id("users"),
        exercise: v.string(),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const analyses = await ctx.db
            .query("formAnalysis")
            .withIndex("by_exercise", (q) => q.eq("exercise", args.exercise))
            .filter((q) => q.eq(q.field("userId"), args.userId))
            .order("desc")
            .take(args.limit || 10);

        return analyses;
    },
});

// Delete analysis
export const deleteAnalysis = mutation({
    args: {
        analysisId: v.id("formAnalysis"),
    },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.analysisId);
        return { success: true };
    },
});
