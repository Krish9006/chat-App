"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Plus, MessageSquare, Users } from "lucide-react";
import { cn, formatMessageDate } from "@/lib/utils";
import { Id } from "../../../convex/_generated/dataModel";
import { UserButton } from "@clerk/nextjs";
import { SidebarSkeleton } from "./chat-skeleton";
import { CreateGroupModal } from "./create-group-modal";

interface ChatSidebarProps {
    onSelectConversation: (id: Id<"conversations">) => void;
    selectedId: Id<"conversations"> | null;
}

export function ChatSidebar({ onSelectConversation, selectedId }: ChatSidebarProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const conversations = useQuery(api.conversations.getConversations);
    const searchResults = useQuery(api.users.searchUsers, { search: searchTerm });
    const startConversation = useMutation(api.conversations.getOrCreateConversation);
    const onlineUsers = useQuery(api.presence.getOnlineUsers);

    if (conversations === undefined) {
        return <SidebarSkeleton />;
    }

    const handleStartChat = async (userId: Id<"users">) => {
        try {
            const conversationId = await startConversation({ participantId: userId });
            onSelectConversation(conversationId);
            setSearchTerm("");
        } catch (error) {
            console.error("Failed to start conversation:", error);
        }
    };

    const focusSearch = () => {
        const input = document.getElementById('user-search') as HTMLInputElement;
        if (input) input.focus();
    };

    return (
        <aside className="w-full h-full flex flex-col bg-zinc-900 overflow-hidden">
            <header className="p-4 border-b border-zinc-800 flex items-center justify-between gap-4 bg-zinc-900/50 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <UserButton appearance={{ elements: { avatarBox: "h-9 w-9" } }} />
                    <h2 className="font-bold text-xl tracking-tight">Chats</h2>
                </div>
                <div className="flex items-center gap-2">
                    <CreateGroupModal onGroupCreated={onSelectConversation} />
                    <button
                        onClick={focusSearch}
                        className="p-2.5 hover:bg-zinc-800 rounded-xl transition-all text-zinc-400 hover:text-white bg-zinc-800/50 border border-zinc-700/50"
                    >
                        <Plus size={20} />
                    </button>
                </div>
            </header>

            <div className="p-4 relative">
                <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                <Input
                    id="user-search"
                    placeholder="Search users..."
                    className="bg-zinc-800/50 border-zinc-700/50 pl-10 h-11 focus-visible:ring-1 focus-visible:ring-blue-500 rounded-xl placeholder:text-zinc-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <ScrollArea className="flex-1">
                {searchTerm ? (
                    <div className="p-2 space-y-1">
                        <p className="px-3 py-2 text-xs font-bold text-zinc-500 uppercase tracking-widest opacity-70">Search Results</p>
                        {searchResults?.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 gap-3 opacity-40">
                                <Search size={32} />
                                <p className="text-sm italic">No users found</p>
                            </div>
                        ) : (
                            searchResults?.map((user) => (
                                <button
                                    key={user._id}
                                    onClick={() => handleStartChat(user._id)}
                                    className="w-full flex items-center gap-3 p-3 hover:bg-zinc-800/80 rounded-2xl transition-all group active:scale-[0.98]"
                                >
                                    <div className="relative">
                                        <Avatar className="h-11 w-11 border border-zinc-700 ring-2 ring-transparent group-hover:ring-blue-500/30 transition-all">
                                            <AvatarImage src={user.imageUrl} />
                                            <AvatarFallback className="bg-zinc-800 text-zinc-400">{user.name?.[0]}</AvatarFallback>
                                        </Avatar>
                                        {onlineUsers?.includes(user._id) && (
                                            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-zinc-900 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
                                        )}
                                    </div>
                                    <div className="flex-1 text-left min-w-0">
                                        <p className="font-semibold truncate group-hover:text-blue-400 transition-colors">{user.name}</p>
                                        <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="p-2 space-y-1">
                        <p className="px-3 py-2 text-xs font-bold text-zinc-500 uppercase tracking-widest opacity-70">Recent Conversations</p>
                        {conversations?.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-30">
                                <MessageSquare size={48} />
                                <p className="text-sm">Start a new conversation</p>
                            </div>
                        ) : (
                            conversations?.map((conv: any) => (
                                <button
                                    key={conv._id}
                                    onClick={() => onSelectConversation(conv._id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 p-3 rounded-2xl transition-all group relative active:scale-[0.98]",
                                        selectedId === conv._id ? "bg-blue-600/10" : "hover:bg-zinc-800/80"
                                    )}
                                >
                                    <div className="relative">
                                        <Avatar className={cn(
                                            "h-12 w-12 border border-zinc-800 transition-all ring-2 ring-transparent",
                                            selectedId === conv._id && "ring-blue-500/50"
                                        )}>
                                            <AvatarImage src={conv.isGroup ? undefined : conv.otherUser?.imageUrl} />
                                            <AvatarFallback className="bg-zinc-800 text-zinc-400">
                                                {conv.isGroup ? <Users size={20} /> : conv.otherUser?.name?.[0]}
                                            </AvatarFallback>
                                        </Avatar>
                                        {!conv.isGroup && conv.otherUser && onlineUsers?.includes(conv.otherUser._id) && (
                                            <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-emerald-500 border-2 border-zinc-900 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                        )}
                                    </div>
                                    <div className="flex-1 text-left min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className={cn("font-bold truncate", selectedId === conv._id ? "text-blue-400" : "text-zinc-100")}>
                                                {conv.isGroup ? conv.name : conv.otherUser?.name}
                                            </p>
                                            {conv.lastMessage && (
                                                <span className="text-[10px] text-zinc-500 font-medium">
                                                    {formatMessageDate(conv.lastMessage._creationTime)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <p className={cn(
                                                "text-xs truncate flex-1 font-medium",
                                                conv.unreadCount > 0 ? "text-zinc-100 font-bold" : "text-zinc-500"
                                            )}>
                                                {conv.lastMessage ? conv.lastMessage.content : "No messages yet"}
                                            </p>
                                            {conv.unreadCount > 0 && (
                                                <div className="bg-blue-600 text-[10px] font-bold text-white min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 shadow-[0_0_15px_rgba(37,99,235,0.4)] animate-in zoom-in duration-300">
                                                    {conv.unreadCount}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                )}
            </ScrollArea>
        </aside>
    );
}
