"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";

export function PresenceTracker() {
    const me = useQuery(api.users.me);
    const updatePresence = useMutation(api.presence.updatePresence);

    useEffect(() => {
        if (!me?._id) return;

        const interval = setInterval(() => {
            updatePresence({ userId: me._id });
        }, 10000); // Pulse every 10 seconds

        updatePresence({ userId: me._id });

        return () => clearInterval(interval);
    }, [me?._id, updatePresence]);

    return null;
}
