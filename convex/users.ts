import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const storeUser = mutation({
    args: {
        name: v.optional(v.string()),
        email: v.optional(v.string()),
        imageUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Called storeUser without authentication");
        }

        // Check if the user already exists
        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (user !== null) {
            // If we have seen this user before but their name/image has changed, update them.
            if (
                user.name !== args.name ||
                user.imageUrl !== args.imageUrl ||
                user.email !== args.email
            ) {
                await ctx.db.patch(user._id, {
                    name: args.name,
                    imageUrl: args.imageUrl,
                    email: args.email,
                });
            }
            return user._id;
        }

        // If it's a new identity, create a new User.
        return await ctx.db.insert("users", {
            name: args.name,
            imageUrl: args.imageUrl,
            email: args.email,
            tokenIdentifier: identity.tokenIdentifier,
            lastSeen: Date.now(),
        });
    },
});

export const getUsers = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }
        return await ctx.db.query("users").collect();
    },
});

export const searchUsers = query({
    args: { search: v.string() },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const searchStr = args.search.toLowerCase().trim();
        if (searchStr === "") return [];

        const users = await ctx.db.query("users").collect();

        return users.filter((user) => {
            // Don't show the current user in search results
            if (user.tokenIdentifier === identity.tokenIdentifier) return false;

            const userName = user.name?.toLowerCase() || "";
            const userEmail = user.email?.toLowerCase() || "";

            return userName.includes(searchStr) || userEmail.includes(searchStr);
        }).slice(0, 10);
    },
});

export const updatePresence = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const user = await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();

        if (!user) return;

        await ctx.db.patch(user._id, { lastSeen: Date.now() });
    },
});

export const me = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        return await ctx.db
            .query("users")
            .withIndex("by_token", (q) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();
    },
});
