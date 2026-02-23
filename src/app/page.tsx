"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Authenticated, Unauthenticated } from "convex/react";
import { Button } from "@/components/ui/button";

function FeatureCard({ title, description, icon, color }: { title: string; description: string; icon: string, color: 'blue' | 'indigo' | 'emerald' }) {
  const colors = {
    blue: 'hover:border-blue-500/50 hover:bg-blue-500/5',
    indigo: 'hover:border-indigo-500/50 hover:bg-indigo-500/5',
    emerald: 'hover:border-emerald-500/50 hover:bg-emerald-500/5'
  };

  return (
    <div className={`p-10 rounded-3xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl transition-all duration-500 group ${colors[color]}`}>
      <div className="text-5xl mb-6 transform transition-transform group-hover:scale-110 group-hover:rotate-3 duration-500">{icon}</div>
      <h3 className="text-2xl font-bold mb-3 text-white tracking-tight">{title}</h3>
      <p className="text-zinc-400 leading-relaxed text-lg">{description}</p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-b from-zinc-900 to-zinc-950 text-white selection:bg-blue-500/30">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-transparent to-emerald-500/10 pointer-events-none"></div>

      <div className="z-10 max-w-5xl w-full items-center justify-center font-sans text-sm lg:flex flex-col gap-8 text-center">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <h1 className="text-6xl font-extrabold tracking-tight lg:text-8xl mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 drop-shadow-sm">
            Tars Chat
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Experience real-time messaging with a premium feel. Built for the modern web with Next.js, Convex, and Clerk.
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-6 items-center animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          <Unauthenticated>
            <SignInButton mode="modal">
              <Button size="lg" className="bg-white hover:bg-zinc-200 text-zinc-950 px-10 py-7 text-lg rounded-2xl transition-all hover:scale-[1.02] active:scale-95 shadow-2xl shadow-white/10 font-bold tracking-tight">
                Get Started
              </Button>
            </SignInButton>
            <p className="text-sm text-zinc-500">Sign up in seconds. No credit card required.</p>
          </Unauthenticated>

          <Authenticated>
            <div className="flex flex-col items-center gap-8">
              <div className="p-1.5 rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 shadow-2xl shadow-blue-500/20 animate-pulse">
                <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "h-20 w-20" } }} />
              </div>
              <div className="flex flex-col gap-4">
                <div className="space-y-1">
                  <p className="text-zinc-500 font-medium">Welcome back!</p>
                  <p className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">Ready to chat?</p>
                </div>
                <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-7 text-lg rounded-2xl transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-blue-500/20 font-bold">
                  <a href="/chat">Open Application</a>
                </Button>
              </div>
            </div>
          </Authenticated>
        </div>
      </div>

      <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl px-4 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
        <FeatureCard
          title="Ultra-Fast Sync"
          description="Powered by Convex subscriptions for zero-latency message delivery."
          icon="⚡"
          color="blue"
        />
        <FeatureCard
          title="Clerk Auth"
          description="Enterprise-grade security and user management out of the box."
          icon="🔒"
          color="indigo"
        />
        <FeatureCard
          title="Modern Stack"
          description="A synergy of Next.js 15, TypeScript 5, and Tailwind CSS 4."
          icon="✨"
          color="emerald"
        />
      </div>
    </main>
  );
}
