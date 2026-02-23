import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const setTyping = mutation({
    args: {
        conversationId: v.id("conversations"),
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("typing")
            .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
            .filter((q) => q.eq(q.field("userId"), args.userId))
            .unique();

        const expiresAt = Date.now() + 3000; // 3 seconds

        if (existing) {
            await ctx.db.patch(existing._id, { expiresAt });
        } else {
            await ctx.db.insert("typing", {
                conversationId: args.conversationId,
                userId: args.userId,
                expiresAt,
            });
        }
    },
});

export const getTypingUsers = query({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const now = Date.now();
        const typing = await ctx.db
            .query("typing")
            .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
            .filter((q) => q.gt(q.field("expiresAt"), now))
            .collect();

        return await Promise.all(
            typing.map(async (t) => {
                const user = await ctx.db.get(t.userId);
                return user;
            })
        );
    },
});
