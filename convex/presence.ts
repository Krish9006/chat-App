import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const updatePresence = mutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const presence = await ctx.db
            .query("presence")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .unique();

        if (presence) {
            await ctx.db.patch(presence._id, { updatedAt: Date.now() });
        } else {
            await ctx.db.insert("presence", {
                userId: args.userId,
                updatedAt: Date.now(),
            });
        }
    },
});

export const getOnlineUsers = query({
    handler: async (ctx) => {
        const threshold = Date.now() - 30000; // 30 seconds
        const presences = await ctx.db
            .query("presence")
            .filter((q) => q.gt(q.field("updatedAt"), threshold))
            .collect();

        return presences.map((p) => p.userId);
    },
});
