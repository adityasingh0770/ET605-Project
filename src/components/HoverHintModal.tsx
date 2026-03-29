"use client";

import { motion } from "framer-motion";
import { Box, MousePointer2 } from "lucide-react";

export function HoverHintModal({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/10"
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Box className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">3D view tip</h2>
        </div>
        <p className="text-slate-600 text-sm leading-relaxed mb-4">
          In the practice area, <strong className="text-slate-900">hover the shape and drag</strong> to rotate it. New angles
          often reveal hidden edges, faces, or what a slice or shadow should look like.
        </p>
        <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 mb-6 text-slate-600 text-xs">
          <MousePointer2 className="h-4 w-4 shrink-0 text-violet-500 mt-0.5" />
          <span>Works anywhere you see a 3D solid.</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-colors shadow-sm"
        >
          Got it
        </button>
      </motion.div>
    </div>
  );
}
