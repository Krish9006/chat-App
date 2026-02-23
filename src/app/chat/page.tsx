"use client";

import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { ChatSidebar } from "@/components/chat/sidebar";
import { RedirectToSignIn } from "@clerk/nextjs";
import { useState } from "react";
import { Id } from "../../../convex/_generated/dataModel";
import { ChatWindow } from "@/components/chat/chat-window";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function ChatPage() {
    const [selectedConversationId, setSelectedConversationId] = useState<Id<"conversations"> | null>(null);
    const [showSidebar, setShowSidebar] = useState(true);

    const handleSelectConversation = (id: Id<"conversations">) => {
        setSelectedConversationId(id);
        setShowSidebar(false);
    };

    const handleBackToSidebar = () => {
        setShowSidebar(true);
    };

    return (
        <div className="h-screen bg-zinc-950 text-white">
            <AuthLoading>
                <div className="h-full flex flex-col items-center justify-center gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
                    <p className="text-zinc-500 animate-pulse">Establishing secure connection...</p>
                </div>
            </AuthLoading>

            <Authenticated>
                <div className="flex h-full overflow-hidden relative">
                    <div className={cn(
                        "h-full transition-all duration-300 ease-in-out lg:static lg:block absolute inset-y-0 left-0 z-20 w-80 bg-zinc-900 border-r border-zinc-800",
                        showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                    )}>
                        <ChatSidebar
                            onSelectConversation={handleSelectConversation}
                            selectedId={selectedConversationId}
                        />
                    </div>
                    <main className={cn(
                        "flex-1 flex flex-col min-w-0 h-full transition-all duration-300 ease-in-out bg-zinc-950",
                        !showSidebar ? "translate-x-0" : "translate-x-full lg:translate-x-0 lg:static absolute inset-0 z-10"
                    )}>
                        {selectedConversationId ? (
                            <ChatWindow
                                conversationId={selectedConversationId}
                                onBack={handleBackToSidebar}
                            />
                        ) : (
                            <div className="flex-1 flex items-center justify-center flex-col gap-4 text-zinc-500">
                                <div className="text-6xl text-zinc-800 p-8 rounded-full bg-zinc-900/50 mb-4 animate-bounce">✉️</div>
                                <h2 className="text-2xl font-bold text-white">Your Workspace</h2>
                                <p className="text-sm max-w-xs text-center">Select a conversation to start messaging or search for new users in the sidebar.</p>
                            </div>
                        )}
                    </main>
                </div>
            </Authenticated>

            <Unauthenticated>
                <RedirectToSignIn />
            </Unauthenticated>
        </div>
    );
}
