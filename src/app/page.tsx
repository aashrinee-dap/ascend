"use client";

import { useState, useEffect, useRef } from "react";

type Priority = "critical" | "important" | "routine";
type Energy = "low" | "steady" | "peak";

interface Task {
  id: string;
  text: string;
  priority: Priority;
  done: boolean;
}

const TIMER_MODES = {
  focus: { label: "Focus (25m)", minutes: 25 },
  deep: { label: "Deep Work (50m)", minutes: 50 },
  recovery: { label: "Recovery (5m)", minutes: 5 },
};

const ENERGY_ADVICE: Record<Energy, { title: string; tip: string; color: string }> = {
  low: {
    title: "Low Battery — Protect Your Baseline",
    tip: "Stick to 1 Critical task today. Use 25m focus blocks and take real breaks away from screens.",
    color: "bg-amber-50 border-amber-200 text-amber-900",
  },
  steady: {
    title: "Steady — Optimal Sustainable Pace",
    tip: "Clear your Critical tasks first while cognitive load is low, then move through Important items.",
    color: "bg-sky-50 border-sky-200 text-sky-900",
  },
  peak: {
    title: "Peak Focus — High-Yield Window",
    tip: "Run a 50m Deep Work block on your hardest, highest-leverage project right now.",
    color: "bg-emerald-50 border-emerald-200 text-emerald-900",
  },
};

export default function Home() {
  // Replace this URL with your real Stripe Payment Link or Gumroad link
  const PAYMENT_LINK = "https://buy.stripe.com/YOUR_PAYMENT_LINK_HERE";

  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", text: "Complete top high-yield task for the day", priority: "critical", done: false },
    { id: "2", text: "Review tomorrow's schedule before winding down", priority: "important", done: false },
    { id: "3", text: "Hydrate & step outside for 10 minutes", priority: "routine", done: false },
  ]);
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("critical");

  const [mode, setMode] = useState<keyof typeof TIMER_MODES>("focus");
  const [secondsLeft, setSecondsLeft] = useState(TIMER_MODES.focus.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [energy, setEnergy] = useState<Energy>("steady");
  const [showProModal, setShowProModal] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved data from browser
  useEffect(() => {
    const savedTasks = localStorage.getItem("ascend_tasks");
    const savedEnergy = localStorage.getItem("ascend_energy") as Energy | null;
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedEnergy && ENERGY_ADVICE[savedEnergy]) setEnergy(savedEnergy);
    setLoaded(true);
  }, []);

  // Save data when it changes
  useEffect(() => {
    if (loaded) {
      localStorage.setItem("ascend_tasks", JSON.stringify(tasks));
      localStorage.setItem("ascend_energy", energy);
    }
  }, [tasks, energy, loaded]);

  // Countdown logic
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const switchMode = (newMode: keyof typeof TIMER_MODES) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(TIMER_MODES[newMode].minutes * 60);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([{ id: Date.now().toString(), text: newTask.trim(), priority: newPriority, done: false }, ...tasks]);
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const progressPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const badgeStyle: Record<Priority, string> = {
    critical: "bg-rose-100 text-rose-700 border-rose-200",
    important: "bg-amber-100 text-amber-700 border-amber-200",
    routine: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white font-bold">
              A
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none tracking-tight">Ascend</h1>
              <p className="text-[11px] font-medium text-slate-500">Productivity built by a doctor</p>
            </div>
          </div>
          <button
            onClick={() => setShowProModal(true)}
            className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
          >
            Upgrade to Pro
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        {/* Hero / Progress Strip */}
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Clinical-grade focus, zero burnout.
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Triage your priorities, protect your cognitive energy, and execute what matters most today.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Today&apos;s Progress</div>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="text-xs font-bold text-slate-800">{progressPct}%</div>
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-12">
          {/* Left Column: Focus Timer & Energy Check-in */}
          <div className="space-y-6 md:col-span-5">
            {/* Focus Timer Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex gap-1.5 rounded-lg bg-slate-100 p-1">
                {(Object.keys(TIMER_MODES) as Array<keyof typeof TIMER_MODES>).map((key) => (
                  <button
                    key={key}
                    onClick={() => switchMode(key)}
                    className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                      mode === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {TIMER_MODES[key].label.split(" ")[0]}
                  </button>
                ))}
              </div>

              <div className="my-8 text-center">
                <div className="text-6xl font-bold tabular-nums tracking-tight text-slate-900">
                  {formatTime(secondsLeft)}
                </div>
                <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  {TIMER_MODES[mode].label}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setIsRunning(!isRunning)}
                  className="flex-1 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                >
                  {isRunning ? "Pause" : secondsLeft === 0 ? "Restart" : "Start Focus"}
                </button>
                <button
                  onClick={() => switchMode(mode)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Energy Check-In Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">Daily Energy Check-In</h3>
              <p className="mt-1 text-xs text-slate-500">Match your workload to your real capacity.</p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {(["low", "steady", "peak"] as Energy[]).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setEnergy(lvl)}
                    className={`rounded-lg border py-2 text-xs font-semibold capitalize transition cursor-pointer ${
                      energy === lvl
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className={`mt-4 rounded-xl border p-3.5 text-xs ${ENERGY_ADVICE[energy].color}`}>
                <div className="font-bold">{ENERGY_ADVICE[energy].title}</div>
                <p className="mt-1 opacity-90">{ENERGY_ADVICE[energy].tip}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Triage Task Board */}
          <div className="md:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-full flex flex-col">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Triage Task List</h3>
                  <p className="text-xs text-slate-500">Categorize tasks like a clinician: Critical first.</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {completedCount}/{tasks.length} done
                </span>
              </div>

              {/* Add Task Form */}
              <form onSubmit={addTask} className="mt-5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a task to triage..."
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Priority)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-slate-900"
                >
                  <option value="critical">Critical</option>
                  <option value="important">Important</option>
                  <option value="routine">Routine</option>
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                >
                  Add
                </button>
              </form>

              {/* Task List */}
              <div className="mt-5 flex-1 space-y-2.5">
                {tasks.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    All clear. Add a priority above to get started.
                  </p>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                        task.done ? "border-slate-100 bg-slate-50 opacity-60" : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggleTask(task.id)}
                          className="h-4 w-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                        />
                        <span
                          className={`truncate text-sm ${
                            task.done ? "line-through text-slate-400" : "text-slate-800"
                          }`}
                        >
                          {task.text}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            badgeStyle[task.priority]
                          }`}
                        >
                          {task.priority}
                        </span>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer px-1"
                          title="Delete task"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Pro Upgrade Modal */}
      {showProModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                  Founder&apos;s Pass
                </span>
                <h3 className="mt-2 text-xl font-bold text-slate-900">Ascend Pro</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Unlock the full doctor-designed productivity suite.
                </p>
              </div>
              <button
                onClick={() => setShowProModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span> Unlimited Triage Tasks &amp; Focus Sessions
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span> Shift-Work &amp; Exam Sprint Presets
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span> Burnout Trend Tracking &amp; Weekly Reviews
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span> Lifetime Founder&apos;s Updates
              </li>
            </ul>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-slate-900">$19</span>
              <span className="text-xs font-medium text-slate-500">AUD one-time launch offer</span>
            </div>

            <a
              href={PAYMENT_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block w-full rounded-xl bg-slate-900 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Get Ascend Pro Now →
            </a>
            <p className="mt-2.5 text-center text-[11px] text-slate-400">
              Secure checkout • Instant access
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
