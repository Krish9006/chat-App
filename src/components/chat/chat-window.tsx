"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { Loader2, ArrowLeft, Users } from "lucide-react";
import { useEffect } from "react";
import { ChatWindowSkeleton } from "./chat-skeleton";
import { cn } from "@/lib/utils";

interface ChatWindowProps {
    conversationId: Id<"conversations">;
    onBack?: () => void;
}

export function ChatWindow({ conversationId, onBack }: ChatWindowProps) {
    const conversation = useQuery(api.conversations.getConversations)?.find(c => c._id === conversationId);
    const messages = useQuery(api.messages.list, { conversationId });
    const onlineUsers = useQuery(api.presence.getOnlineUsers);
    const typingUsers = useQuery(api.typing.getTypingUsers, { conversationId });
    const markRead = useMutation(api.conversations.markRead);

    useEffect(() => {
        markRead({ conversationId });
    }, [conversationId, messages, markRead]);

    if (conversation === undefined || messages === undefined) {
        return <ChatWindowSkeleton />;
    }

    const isOnline = conversation.otherUser && onlineUsers?.includes(conversation.otherUser._id);
    const isTyping = typingUsers && typingUsers.length > 0 && typingUsers.some(u => u?._id === conversation.otherUser?._id);

    return (
        <div className="flex-1 flex flex-col h-full bg-zinc-950">
            <header className="h-16 border-b border-zinc-800 flex items-center px-4 lg:px-6 justify-between bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-2 lg:gap-3">
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="lg:hidden p-2 -ml-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
                        >
                            <ArrowLeft size={24} />
                        </button>
                    )}
                    <Avatar>
                        <AvatarImage src={conversation.isGroup ? undefined : conversation.otherUser?.imageUrl} />
                        <AvatarFallback className="bg-zinc-800 text-zinc-400">
                            {conversation.isGroup ? <Users size={20} /> : conversation.otherUser?.name?.[0]}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <h2 className="font-bold text-lg leading-none mb-1 truncate">
                            {conversation.isGroup ? conversation.name : conversation.otherUser?.name}
                        </h2>
                        {conversation.isGroup ? (
                            <p className="text-xs text-zinc-500">{conversation.participants.length} members</p>
                        ) : (
                            <div className="flex items-center gap-1.5">
                                <div className={cn("w-2 h-2 rounded-full", isOnline ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-zinc-600")} />
                                <span className="text-xs text-zinc-500">{isOnline ? "Online" : "Offline"}</span>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <ScrollArea className="flex-1 p-6">
                <MessageList messages={messages} />
                {isTyping && (
                    <div className="flex items-center gap-2 mt-4 animate-pulse">
                        <div className="flex gap-1">
                            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
                        </div>
                        <span className="text-xs text-zinc-500 italic">{conversation.otherUser?.name} is typing...</span>
                    </div>
                )}
            </ScrollArea>

            <MessageInput conversationId={conversationId} />
        </div>
    );
}
