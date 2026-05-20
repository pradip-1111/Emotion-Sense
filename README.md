# EmotionSense: AI-Biofeedback Adaptive Learning Platform

EmotionSense is a state-of-the-art, real-time emotion-aware academy that integrates facial-recognition biofeedback, cognitive state tracking, and gamified learning mechanics. Inspired by the clean, accessible visual aesthetics of modern education portals like **Education.com**, the platform monitors a learner's engagement levels and dynamically adapts the curriculum, hints, questions, and pacing on-the-fly.

---

## 🚀 Key Innovations & Features

### 1. High-Accuracy Dual-Model Emotion Sensing
- Equips the classroom with dual-model computer vision options via `@vladmandic/face-api`:
  - **SSD MobileNet v1**: High-precision detector model with superior face-boundary tracking.
  - **Tiny Face Detector**: Fast, lightweight model optimized for low-latency performance on portable devices.
- Performs expression analysis (neutral, happy, sad, angry, surprised, fearful, disgusted) at throttled frame loops.

### 2. Rest-State Calibration Engine
- Solves the common resting-face bias (e.g. resting frowns or smiles skewing metrics) with a **3-second baseline calibration sequence**.
- Averaged neutral facial geometry is saved per session and subtracted dynamically:
  $$\text{Delta Expression} = \text{Current Raw Value} - \text{Baseline Neutral Value}$$
- Normalizes expression scores to guarantee accurate, individualized cognitive signals.

### 3. Gamification & Adaptive Intervention Engine
- **Focus Streaks**: Encourages deep study by tracking sustained engagement, rewarding streak levels, and giving multiplier notifications.
- **Quest Points**: Interactive overlays pop up with discovery questions. Correct answers immediately award `+10 Quest Points`.
- **Dynamic Shifting Aura**: The insights dashboard features a live, glowing CSS aura (shifting borders, matching background glows, high-contrast typography) that mirrors the student's primary state (e.g. violet for focus, amber for happy, rose for frustration).
- **Engagement Rhythm Sparkline**: Displays a live, animated 30-second historial trend of focus levels to visualize learning rhythms.

### 4. Cinematic Widescreen & Scrollable Dashboard Layout
- **Cinema Top Frame**: Houses the video player in a widescreen theatrical ratio (`aspect-video max-h-[600px]`) at the top of the viewport.
- **Natural Page Scrolling**: Allows the main container to scroll naturally via `min-h-screen overflow-y-auto` while expanding resources panels fully to eliminate annoying inner scroll locks and double scrollbars.
- **Viewport-Level Immersive Overlays**: Triggers quiz and intervention overlays fixed to the center viewport, preventing clipping under bounded parents.

---

## 📊 System Architecture & Data Flow

```mermaid
graph TD
    A[Webcam Feed] --> B(Emotion Monitor)
    B -->|SSD MobileNet / Tiny Face| C{Calibration Baseline?}
    C -->|Yes| D[Apply Baseline Deltas]
    C -->|No| E[Process Raw Expressions]
    D --> F[Dominant Emotion Engine]
    E --> F
    F -->|Smooth EMA alpha=0.35| G(State Estimation)
    G --> H{Intervention Rules Evaluator}
    H -->|Sustained State + Cooldown Met| I[Interactive Interventions]
    H -->|Idle/Standard| J[Sync Live Analytics]
    I -->|MCQ / Hints / Breaks / Encouragement| K[Student Action / Feedback]
    J --> L[(Supabase Database)]
    K --> L
```

---

## 🛠️ Technology Stack

- **Frontend Core**: Next.js (App Router, TypeScript, React)
- **Styling**: Tailwind CSS (with custom `@theme` variables to execute a professional, light-mode palette) + Framer Motion
- **Computer Vision**: `@vladmandic/face-api` (using SSD & Tiny Face model weights)
- **Backend Core**: FastAPI (Python 3.10+, Uvicorn, Pydantic)
- **Database / Auth / Sync**: Supabase (Postgres Database, Row-Level Security, Realtime websockets)

---

## 📂 Repository Structure

```
├── backend/
│   ├── main.py                  # FastAPI service with auxiliary endpoints
│   ├── requirements.txt         # Backend Python dependencies
│   └── Dockerfile               # Container build settings for the API
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Main entry point, auto-healing router, and view wrapper
│   │   │   └── globals.css      # Tailwind v4 theme configurations & fonts
│   │   ├── components/
│   │   │   ├── CourseRoom.tsx   # Live classroom, study tabs, and intervention overlay cards
│   │   │   ├── EmotionMonitor.tsx # Webcam setup, calibration triggers, and overlay feeds
│   │   │   ├── StudentDashboard.tsx # Learning path navigation and category filters
│   │   │   ├── InstructorDashboard.tsx # Teacher real-time metrics and pushed interventions
│   │   │   └── Navbar.tsx       # Glassmorphism header navbar
│   │   └── lib/
│   │       ├── emotion-engine.ts # Calibration formulas and emotion mapping tables
│   │       └── supabase.ts      # Client initialization code
│   ├── public/                  # Static models/weights for face-api
│   ├── package.json
│   └── next.config.js
├── docker-compose.yml           # Local multi-service orchestrator
└── schema_fix.sql               # Database setup, tables, RLS triggers, and schema
```

---

## 🗄️ Database Schema & Supabase Setup

To set up the database, execute the [schema_fix.sql](file:///d:/Software_project/schema_fix.sql) script in your Supabase SQL Editor. This script creates the core structures:

1. **`profiles`**: User metadata, avatar handles, and dashboard roles (`student`, `teacher`, `admin`).
2. **`courses`**: Course listings, descriptions, categories, and video source links.
3. **`live_sessions`**: Session identifiers and engagement metrics.
4. **`interventions`**: Real-time log of generated challenges, hints, and breaks.
5. **Self-Healing Trigger**: Automatically provisions a corresponding learner profile in the `profiles` table upon user signup:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, avatar_url)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'New Learner'),
    'student',
    COALESCE(new.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## ⚙️ Installation & Running Locally

### Prerequisites
- Node.js 18+
- Python 3.10+ (for backend)
- A Supabase Project

### 1. Environment Setup
Create a `.env.local` file inside the `frontend/` directory:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anonymous-key
```

### 2. Running Frontend Locally
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` inside your browser.

### 3. Running Backend Locally
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
API docs are available at `http://localhost:8000/docs`.

### 4. Orchestrating with Docker Compose
To launch both services and mock postgres database services:
```bash
docker compose up --build
```

---

## ⚙️ Design System (Tailwind v4 Setup)

The visual interface utilizes custom variables mapping in [globals.css](file:///d:/Software_project/frontend/src/app/globals.css) to shift classes (like `bg-slate-950`, `bg-warm-900`, `text-warm-100`) to a professional light theme:

- **Primary Page Background**: `#f8fafc` (slate-50 / off-white)
- **Primary Card Background**: `#ffffff` (pure white)
- **Secondary / Hover Background**: `#f1f5f9` (slate-100)
- **Accent Brand Color**: `#0284c7` (Sky Blue)
- **Typography Font Family**: `Inter` (sans-serif)

---

## 🔍 Troubleshooting Guide

> [!WARNING]
> **Webcam Device Locks**:
> If the webcam fails to start or says `Awareness Obscured`, ensure you have permitted camera access in the browser and closed other applications (like Zoom or Teams) that might be holding a lock on the camera device.

> [!NOTE]
> **Database Profile Missing**:
> If Next.js fails to retrieve your profile on first login, wait 2 seconds. The client-side auto-healing router in [page.tsx](file:///d:/Software_project/frontend/src/app/page.tsx) automatically inserts a missing profile row if the Supabase auth trigger is slow to fire.
