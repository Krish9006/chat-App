"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";

export function UserSync() {
    const { user } = useUser();
    const storeUser = useMutation(api.users.storeUser);

    useEffect(() => {
        if (!user) return;

        const syncUser = async () => {
            try {
                await storeUser({
                    name: user.fullName || user.username || "Anonymous",
                    email: user.emailAddresses[0]?.emailAddress,
                    imageUrl: user.imageUrl,
                });
            } catch (error) {
                console.error("Failed to sync user:", error);
            }
        };

        syncUser();
    }, [user, storeUser]);

    return null;
}
