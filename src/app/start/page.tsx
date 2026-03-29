"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSessionStore } from "@/store/session-store";
import { BookOpen, ArrowLeft } from "lucide-react";
import { AppLogo } from "@/components/AppLogo";

export default function StartSessionPage() {
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const router = useRouter();
  const initializeSession = useSessionStore((state) => state.initializeSession);

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) return;

    const newSessionId = `s_${studentId}_${Date.now()}`;
    initializeSession({ studentId, sessionId: newSessionId, studentName });

    router.push(`/intro/${newSessionId}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      <Link
        href="/welcome"
        className="z-10 mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-violet-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to welcome
      </Link>

      <div className="z-10 w-full max-w-md bg-white border border-slate-200/90 p-8 rounded-2xl shadow-lg shadow-slate-900/5">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-md">
            <AppLogo className="w-12 h-12" />
          </div>
        </div>

        <h1 className="text-3xl tracking-tight font-bold text-center text-slate-900 mb-2">Sign in to learn</h1>
        <p className="text-slate-600 text-center mb-8">Visualising solid shapes · Grade 7</p>

        <form onSubmit={handleStartSession} className="space-y-6">
          <div>
            <label htmlFor="studentName" className="block text-sm font-medium text-slate-700 mb-2">
              Preferred name (optional)
            </label>
            <input
              type="text"
              id="studentName"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              suppressHydrationWarning
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition-all placeholder:text-slate-400 shadow-sm"
              placeholder="e.g. Ashwin"
            />
          </div>
          <div>
            <label htmlFor="studentId" className="block text-sm font-medium text-slate-700 mb-2">
              Student ID
            </label>
            <input
              type="text"
              id="studentId"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              suppressHydrationWarning
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition-all placeholder:text-slate-400 shadow-sm"
              placeholder="e.g. s_1042"
              required
            />
          </div>

          <button
            type="submit"
            suppressHydrationWarning
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-violet-200/60 hover:-translate-y-0.5 active:translate-y-0"
          >
            <BookOpen className="w-5 h-5" />
            Continue to intro
          </button>
        </form>
      </div>

      <p className="z-10 mt-8 text-slate-500 text-sm">ET605 Project • Perpetual Motion Squad</p>
    </div>
  );
}
