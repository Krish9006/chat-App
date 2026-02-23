"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Smile, Paperclip } from "lucide-react";

export function MessageInput({ conversationId }: { conversationId: Id<"conversations"> }) {
    const [content, setContent] = useState("");
    const sendMessage = useMutation(api.messages.send);
    const me = useQuery(api.users.me);
    const setTyping = useMutation(api.typing.setTyping);

    useEffect(() => {
        if (content.trim() && me?._id) {
            setTyping({ conversationId, userId: me._id });
        }
    }, [content, conversationId, me?._id, setTyping]);

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const messageContent = content.trim();
        if (!messageContent) return;

        try {
            setContent("");
            await sendMessage.withOptimisticUpdate((localStore) => {
                const existingMessages = localStore.getQuery(api.messages.list, { conversationId });
                if (existingMessages !== undefined && me) {
                    const optimisticMessage = {
                        _id: `temp-${Date.now()}` as Id<"messages">,
                        _creationTime: Date.now(),
                        conversationId,
                        senderId: me._id,
                        content: messageContent,
                        type: "text",
                        isDeleted: false,
                        sender: me,
                        reactions: [],
                    };
                    localStore.setQuery(api.messages.list, { conversationId }, [...existingMessages, optimisticMessage]);
                }
            })({
                conversationId,
                content: messageContent,
                type: "text",
            });
        } catch (error) {
            console.error("Failed to send message:", error);
            // Optionally restore content on error
            setContent(messageContent);
        }
    };

    return (
        <div className="p-4 bg-zinc-900/50 backdrop-blur-md border-t border-zinc-800">
            <form onSubmit={handleSubmit} className="relative flex items-center gap-2 max-w-6xl mx-auto">
                <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" className="text-zinc-500 hover:text-white rounded-full">
                        <Paperclip size={20} />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="text-zinc-500 hover:text-white rounded-full">
                        <Smile size={20} />
                    </Button>
                </div>

                <Input
                    placeholder="Type a message..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="bg-zinc-800 border-none px-6 py-6 h-12 rounded-2xl focus-visible:ring-1 focus-visible:ring-blue-500 transition-all font-medium"
                />

                <Button
                    type="submit"
                    disabled={!content.trim()}
                    size="icon"
                    className="shrink-0 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl h-12 w-12 shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 disabled:bg-zinc-800"
                >
                    <Send size={20} className={content.trim() ? "translate-x-0.5" : ""} />
                </Button>
            </form>
        </div>
    );
}
