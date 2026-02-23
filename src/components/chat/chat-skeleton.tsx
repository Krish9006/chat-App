"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function SidebarSkeleton() {
    return (
        <div className="w-full h-full flex flex-col bg-zinc-900 overflow-hidden">
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-9 rounded-full bg-zinc-800" />
                    <Skeleton className="h-6 w-16 bg-zinc-800" />
                </div>
                <Skeleton className="h-9 w-9 rounded-xl bg-zinc-800" />
            </div>
            <div className="p-4">
                <Skeleton className="h-11 w-full rounded-xl bg-zinc-800" />
            </div>
            <div className="p-2 space-y-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-3">
                        <Skeleton className="h-12 w-12 rounded-full bg-zinc-800" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-24 bg-zinc-800" />
                            <Skeleton className="h-3 w-full bg-zinc-800 opacity-50" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function ChatWindowSkeleton() {
    return (
        <div className="flex-1 flex flex-col h-full bg-zinc-950">
            <header className="h-16 border-b border-zinc-800 flex items-center px-6 justify-between bg-zinc-900/50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full bg-zinc-800" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32 bg-zinc-800" />
                        <Skeleton className="h-3 w-16 bg-zinc-800" />
                    </div>
                </div>
            </header>
            <div className="flex-1 p-6 space-y-6 overflow-hidden">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
                        <Skeleton className={`h-12 w-[60%] rounded-2xl bg-zinc-800 ${i % 2 === 0 ? "rounded-br-none" : "rounded-bl-none"}`} />
                    </div>
                ))}
            </div>
            <div className="p-4 border-t border-zinc-800">
                <Skeleton className="h-12 w-full rounded-2xl bg-zinc-800" />
            </div>
        </div>
    );
}
