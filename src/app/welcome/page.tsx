"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Box, Shapes } from "lucide-react";
import { AppLogo } from "@/components/AppLogo";

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.12),transparent)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:3rem_3rem]" />

      <div className="relative z-10 flex flex-col min-h-screen items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl text-center"
        >
          <motion.div
            className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-1.5 text-xs font-medium text-violet-800 mb-8 shadow-sm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <AppLogo className="w-6 h-6" />
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            Grade 7 · Visualising solid shapes
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 tracking-tight mb-6">
            Step inside{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-teal-600 to-sky-600">
              3D thinking
            </span>
          </h1>

          <p className="text-lg text-slate-600 mb-10 leading-relaxed max-w-xl mx-auto">
            Your personal tutor blends quick theory, interactive solids, nets, slices, and shadows — with patient retries and
            hints — so spatial ideas click before the final check.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-14">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/start"
                className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-semibold px-8 py-4 shadow-md shadow-violet-200/80 transition-colors"
              >
                Begin your session
                <ArrowRight className="h-5 w-5" />
              </Link>
            </motion.div>
            <p className="text-slate-500 text-sm">No account — just your student ID on the next screen.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {[
              { icon: Box, title: "Spin real solids", body: "Rotate cubes, prisms, cones, and more to count and predict." },
              { icon: Shapes, title: "Fold nets in your head", body: "Cube grids plus varied net and view questions." },
              { icon: Sparkles, title: "Guided path", body: "Theory → practice → review if needed → final assessment." },
            ].map(({ icon: Icon, title, body }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.08 }}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
              >
                <Icon className="h-8 w-8 text-violet-600 mb-3" />
                <h3 className="text-slate-900 font-semibold mb-1">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{body}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
