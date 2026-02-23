import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreateConversation = mutation({
    args: {
        participantId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const currentUser = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!currentUser) throw new Error("User not found");

        // Check if conversation already exists
        const existing = await ctx.db
            .query("conversations")
            .filter((q) =>
                q.and(
                    q.eq(q.field("isGroup"), false),
                    q.or(
                        q.and(
                            q.eq(q.field("participants"), [currentUser._id, args.participantId])
                        ),
                        q.and(
                            q.eq(q.field("participants"), [args.participantId, currentUser._id])
                        )
                    )
                )
            )
            .unique();

        if (existing) return existing._id;

        // Create new conversation
        const convId = await ctx.db.insert("conversations", {
            participants: [currentUser._id, args.participantId],
            isGroup: false,
        });

        // Initial read receipt
        await ctx.db.insert("readReceipts", {
            conversationId: convId,
            userId: currentUser._id,
            lastReadTime: Date.now(),
        });

        return convId;
    },
});

export const markRead = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!user) throw new Error("User not found");

        const existing = await ctx.db
            .query("readReceipts")
            .withIndex("by_conversation_user", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", user._id)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, { lastReadTime: Date.now() });
        } else {
            await ctx.db.insert("readReceipts", {
                conversationId: args.conversationId,
                userId: user._id,
                lastReadTime: Date.now(),
            });
        }
    },
});

export const getConversations = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!user) return [];

        const conversations = await ctx.db.query("conversations").collect();

        // Filter conversations where the user is a participant
        const userConversations = conversations.filter((c) =>
            c.participants.includes(user._id)
        );

        // Enrich with participant data, last message, and unread count
        const enriched = await Promise.all(
            userConversations.map(async (c) => {
                const otherId = c.participants.find((p) => p !== user._id);
                const otherUser = otherId ? await ctx.db.get(otherId) : null;

                const lastMessage = c.lastMessageId ? await ctx.db.get(c.lastMessageId) : null;

                const receipt = await ctx.db
                    .query("readReceipts")
                    .withIndex("by_conversation_user", (q) =>
                        q.eq("conversationId", c._id).eq("userId", user._id)
                    )
                    .unique();

                const lastReadTime = receipt?.lastReadTime || 0;

                const unreadCount = await ctx.db
                    .query("messages")
                    .withIndex("by_conversation", (q) => q.eq("conversationId", c._id))
                    .filter((q) => q.gt(q.field("_creationTime"), lastReadTime))
                    .collect()
                    .then(msgs => msgs.filter(m => m.senderId !== user._id).length);

                return {
                    ...c,
                    otherUser,
                    lastMessage,
                    unreadCount,
                };
            })
        );

        return enriched;
    },
});

export const createGroup = mutation({
    args: {
        participantIds: v.array(v.id("users")),
        name: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
            .unique();

        if (!user) throw new Error("User not found");

        const participantIds = [...new Set([...args.participantIds, user._id])];

        const convId = await ctx.db.insert("conversations", {
            participants: participantIds,
            isGroup: true,
            name: args.name,
        });

        // Initialize read receipt for all participants (optional, but good for UX)
        for (const pId of participantIds) {
            await ctx.db.insert("readReceipts", {
                conversationId: convId,
                userId: pId,
                lastReadTime: Date.now(),
            });
        }

        return convId;
    },
});
