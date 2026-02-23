"use client";

import { useRef, useEffect, useState } from "react";
import { formatMessageDate } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";
import { ArrowDown, Trash2, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function MessageList({ messages }: { messages: any[] }) {
    const { user } = useUser();
    const [showScrollButton, setShowScrollButton] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);

    const deleteMessage = useMutation(api.messages.remove);
    const toggleReaction = useMutation(api.messages.toggleReaction);

    const emojis = ["👍", "❤️", "😂", "😮", "😢"];

    // Auto-scroll logic is now handled by the parent container in ChatWindow
    // but we can still use messages dependency to trigger parent scroll if needed.

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center h-full opacity-50 gap-4 mt-20">
                <div className="text-6xl text-zinc-800">💬</div>
                <p className="text-zinc-500 italic">No messages yet. Say hello!</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            {messages.map((message, index) => {
                const isMe = message.sender?.tokenIdentifier?.includes(user?.id);
                const prevMessage = messages[index - 1];
                const isSameSender = prevMessage?.senderId === message.senderId;

                // Group reactions by emoji
                const reactionCounts = message.reactions?.reduce((acc: any, curr: any) => {
                    acc[curr.emoji] = (acc[curr.emoji] || 0) + 1;
                    return acc;
                }, {});

                return (
                    <div
                        key={message._id}
                        className={cn(
                            "flex items-end gap-2 group mb-1",
                            isMe ? "flex-row-reverse" : "flex-row"
                        )}
                    >
                        {!isMe && (
                            <div className="w-8 shrink-0">
                                {!isSameSender && (
                                    <Avatar className="h-8 w-8 mb-1">
                                        <AvatarImage src={message.sender?.imageUrl} />
                                        <AvatarFallback>{message.sender?.name?.[0]}</AvatarFallback>
                                    </Avatar>
                                )}
                            </div>
                        )}
                        <div className={cn("flex flex-col gap-1 max-w-[80%]", isMe ? "items-end" : "items-start")}>
                            <div className="flex items-center gap-2 group/bubble">
                                <div
                                    className={cn(
                                        "px-4 py-2.5 rounded-2xl text-sm shadow-sm transition-all duration-300 relative",
                                        isMe
                                            ? "bg-blue-600 text-white rounded-br-none"
                                            : "bg-zinc-800 text-zinc-100 rounded-bl-none",
                                        message.isDeleted && "bg-zinc-900 border border-zinc-800 text-zinc-500 italic"
                                    )}
                                >
                                    <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>

                                    {/* Reaction Badge on bubble */}
                                    {message.reactions?.length > 0 && (
                                        <div className={cn(
                                            "absolute -bottom-2 flex gap-1",
                                            isMe ? "right-0" : "left-0"
                                        )}>
                                            {Object.entries(reactionCounts).map(([emoji, count]) => (
                                                <div key={emoji} className="bg-zinc-900 border border-zinc-800 rounded-full px-1.5 py-0.5 text-[10px] flex items-center gap-1 shadow-lg">
                                                    <span>{emoji}</span>
                                                    <span className="text-zinc-400 font-bold">{count as number}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Actions Menu */}
                                {!message.isDeleted && (
                                    <div className={cn(
                                        "flex items-center gap-1 opacity-0 group-hover/bubble:opacity-100 transition-opacity",
                                        isMe ? "flex-row-reverse" : "flex-row"
                                    )}>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <button className="p-1.5 hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-zinc-300 transition-colors">
                                                    <Smile size={14} />
                                                </button>
                                            </PopoverTrigger>
                                            <PopoverContent side="top" align="center" className="w-fit p-1 bg-zinc-900 border-zinc-800 rounded-full flex gap-1 shadow-2xl">
                                                {emojis.map((emoji) => (
                                                    <button
                                                        key={emoji}
                                                        onClick={() => toggleReaction({ messageId: message._id, emoji })}
                                                        className="p-1 px-2 hover:bg-zinc-800 rounded-full transition-colors text-lg"
                                                    >
                                                        {emoji}
                                                    </button>
                                                ))}
                                            </PopoverContent>
                                        </Popover>

                                        {isMe && (
                                            <button
                                                onClick={() => deleteMessage({ messageId: message._id })}
                                                className="p-1.5 hover:bg-red-500/10 rounded-full text-zinc-500 hover:text-red-400 transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                            <p className={cn(
                                "text-[10px] mt-1 opacity-0 group-hover:opacity-40 transition-opacity uppercase font-medium tracking-tight px-1",
                                isMe ? "text-right" : "text-left"
                            )}>
                                {formatMessageDate(message._creationTime)}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
