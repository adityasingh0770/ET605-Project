# Visualising Solid Shapes: an Intelligent Tutoring System (ET605)

An interactive, adaptive tutoring system for the NCERT **Grade 7 chapter "Visualising Solid Shapes."** Students learn with manipulable **3D simulations** instead of static diagrams, and a **Bayesian Knowledge Tracing** learner model decides when they have mastered a concept, when to keep practising and when to step in with remediation.

Built with Next.js 16, React 19, React Three Fiber, Framer Motion, Zustand and Tailwind CSS 4, as a chapter module for the ET605 Merge portal.

---

## What the student does

```
/welcome → /start (student ID + name) → /intro/[sessionId] → /session/[sessionId]
                                                         │
     for each of the 5 concepts: theory (with figures) → 5 practice items (3D / MCQ)
                                                         │
                 review of deferred questions → final assessment → chapter complete
```

### The five concept modules

| Concept | Interactive module | What it trains |
|---|---|---|
| Faces, Edges and Vertices | `FacesEdgesVertices` | Counting F, E and V on rotatable 3D solids |
| Nets of 3D Shapes | `NetFoldingSimulator`, `NetMcqPanel` | Building a cube net on a grid and watching it fold; NCERT-style "which net makes this solid?" MCQs |
| Isometric Sketches | `IsometricDrawingSandbox` | Matching and drawing solids on an isometric dot grid |
| Cross Sections | `CrossSectionSimulator` | Predicting the 2D section when a solid is sliced horizontally, vertically or diagonally |
| Shadow Projections | `ShadowProjectionLab` | Predicting the shadow a solid casts from different light directions |

Every module starts with a short **theory** screen (`ModuleTheory`, `TheoryDiagrams`, figures in `public/theory/`). Then comes **practice** with hover hints (`moduleHints.ts`) and an animated tutor mascot.

---

## Adaptivity

### Learner model: Bayesian Knowledge Tracing (`src/lib/models/bkt.ts`)

Each concept tracks P(L), the probability that the student knows it. P(L) is updated after every answer:

```
P(L | correct)   = P(L)(1−S) / [P(L)(1−S) + (1−P(L))G]
P(L | incorrect) = P(L)S     / [P(L)S + (1−P(L))(1−G)]
P(L′)            = P(L | obs) + (1 − P(L | obs)) · T
```

Default parameters: P(L₀) = 0.30, T = 0.20, G = 0.10, S = 0.10.

### Pedagogical model (`src/lib/models/pedagogical.ts`)

| Condition | Action |
|---|---|
| P(L) ≥ 0.85 | Advance to the next concept |
| Wrong answer and P(L) ≤ 0.40 | Launch remediation for the concept |
| Otherwise | Continue practice |

On top of the model:

- Each module asks **5 practice items**. Items are drawn in a deterministic seeded shuffle per session and skip questions the student has already solved (`practiceBank.ts`).
- After **5 wrong attempts** an item is skipped and **deferred** to a review round before the final assessment (`ReviewBeforeFinal`).
- A **final assessment** spans all five concepts (`finalAssessment.ts`, `FinalAssessment`).

### Domain model (`src/lib/models/domain.ts`)

The 5 concepts map to the Merge portal's subtopic IDs (`grade7_visualising_solid_shapes_*`).

---

## Merge portal integration

| Endpoint | Purpose |
|---|---|
| `GET /api/metadata` | Chapter metadata for the portal: grade, chapter ID, the 5 subtopics with difficulty, expected completion time, prerequisites |
| `POST /api/session` | Receives the session payload. It validates all 14 required fields and logs the payload (the hand-off point to forward to the portal or a database) |

The client builds the payload in `src/lib/telemetry.ts` when a session is **completed** or **exited midway**:

```json
{
  "student_id": "...", "session_id": "...", "chapter_id": "grade7_visualising_solid_shapes",
  "timestamp": "ISO-8601", "session_status": "completed | exited_midway",
  "correct_answers": 0, "wrong_answers": 0, "questions_attempted": 0, "total_questions": 0,
  "retry_count": 0, "hints_used": 0, "total_hints_embedded": 0,
  "time_spent_seconds": 0, "topic_completion_ratio": 0
}
```

Failed sends are kept in a `localStorage` retry queue and resent when the next session starts (up to 3 attempts).

---

## Getting started

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:3000  (/ redirects to /welcome)
```

Production:

```bash
npm run build
npm start
```

Lint with `npm run lint`. It currently reports 4 React Compiler errors (`set-state-in-effect`, plus one `purity` case in an event handler). These are performance and style rules, not build failures, and are left as-is to avoid changing behaviour in the deployed app.

## Project structure

```text
src/
├── app/
│   ├── welcome/                 landing page
│   ├── start/                   student ID / name entry, creates the session
│   ├── intro/[sessionId]/       chapter introduction
│   ├── session/[sessionId]/     learning session → review → final → completion
│   └── api/
│       ├── metadata/route.ts    chapter metadata for the portal
│       └── session/route.ts     session payload receiver
├── components/
│   ├── LearningSession.tsx      module flow: theory → practice → next concept
│   ├── ModuleTheory.tsx, theory/TheoryDiagrams.tsx
│   ├── ReviewBeforeFinal.tsx, FinalAssessment.tsx
│   ├── HoverHintModal.tsx, TutorMascot.tsx, AppLogo.tsx
│   └── modules/                 the 3D / interactive simulators
├── lib/
│   ├── models/                  bkt.ts, pedagogical.ts, domain.ts
│   ├── practiceBank.ts, netMcqData.ts, finalAssessment.ts, moduleHints.ts, theory.ts
│   ├── telemetry.ts             payload builder + retry queue
│   └── confetti.ts
└── store/session-store.ts       Zustand session state (mastery per concept, stage, counters)
public/theory/                   theory figures
```

## Tech stack

| Layer | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| 3D | three.js, @react-three/fiber, @react-three/drei |
| UI | Tailwind CSS 4, Framer Motion, lucide-react, canvas-confetti |
| State | Zustand |

## Deployment

The app is a standard Next.js project, so it deploys to Vercel or any Node host (`npm run build && npm start`). To store session payloads permanently, change `src/app/api/session/route.ts` to forward to the portal webhook or write to a database.
