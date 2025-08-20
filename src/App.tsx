import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Play, Pause, RotateCcw, CheckCircle2, Plus, Minus, TimerReset,
  Dumbbell, Activity, Upload, Download, History, Settings, Trophy
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { CATALOG, ZONE_LABEL } from "./data/catalog";

/* ========= Tipos ========= */
type Unit = "kg" | "lb";
type SetTemplate = { targetReps: number; targetWeight: number };
type ExerciseTemplate = { id: string; name: string; notes?: string; sets: SetTemplate[] };
type WorkoutTemplate = { id: string; name: string; dayOfWeek?: number; exercises: ExerciseTemplate[] };
type PerformedSet = { reps: number; weight: number; rpe?: number; completedAt: string };
type ExerciseSession = { exerciseId: string; exerciseName: string; sets: PerformedSet[] };
type WorkoutSession = {
  id: string; templateId?: string; templateName?: string;
  startedAt: string; endedAt?: string; unit: Unit; notes?: string;
  exercises: ExerciseSession[];
};
type SettingsT = { unit: Unit; defaultRestSec: number; autoStartRest: boolean; soundOn: boolean; vibrateOn: boolean };

/* ========= LocalStorage + Sanitizers ========= */
const LS_TEMPLATES = "gym.templates.v1";
const LS_SESSIONS = "gym.sessions.v1";
const LS_SETTINGS = "gym.settings.v1";
const LS_SELECTED_TEMPLATE = "gym.selectedTemplateId";

function safeLoad<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function saveJSON<T>(key: string, value: T) { localStorage.setItem(key, JSON.stringify(value)); }
const uid = () => Math.random().toString(36).slice(2);
const asNumber = (n: any, d = 0) => {
  const x = Number(n);
  return Number.isFinite(x) ? x : d;
};
function sanitizeTemplates(maybe: any): WorkoutTemplate[] {
  const sample = sampleTemplates;
  if (!Array.isArray(maybe) || maybe.length === 0) return sample;
  return maybe.filter(Boolean).map((t: any) => ({
    id: String(t?.id ?? uid()),
    name: String(t?.name ?? "Plantilla"),
    dayOfWeek: typeof t?.dayOfWeek === "number" ? t.dayOfWeek : undefined,
    exercises: Array.isArray(t?.exercises)
      ? t.exercises.filter(Boolean).map((e: any) => ({
          id: String(e?.id ?? uid()),
          name: String(e?.name ?? "Ejercicio"),
          notes: e?.notes ? String(e.notes) : undefined,
          sets: Array.isArray(e?.sets) && e.sets.length
            ? e.sets.filter(Boolean).map((s: any) => ({
                targetReps: asNumber(s?.targetReps, 10),
                targetWeight: asNumber(s?.targetWeight, 0),
              }))
            : [{ targetReps: 10, targetWeight: 0 }],
        }))
      : [],
  }));
}
function sanitizeSessions(maybe: any): WorkoutSession[] {
  if (!Array.isArray(maybe)) return [];
  return maybe.filter(Boolean);
}

/* ========= Datos de ejemplo (tu rutina) ========= */
const sampleTemplates: WorkoutTemplate[] = [
  {
    id: "lunes-push",
    name: "Lunes — Empuje (pecho/hombro/tríceps)",
    dayOfWeek: 1,
    exercises: [
      { id: "press-banca", name: "Press de banca (barra o mancuernas)", notes: "Alt: mancuernas/Smith/máquina", sets: [{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0}] },
      { id: "press-hombros", name: "Press de hombros (mancuernas o barra)", notes: "Alt: militar/máquina", sets: [{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0}] },
      { id: "flexiones", name: "Flexiones (push-ups)", notes: "Al fallo o 15–20", sets: [{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0}] },
      { id: "triceps-ext", name: "Extensiones de tríceps", notes: "Alt: francés/fondos", sets: [{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0}] },
      { id: "elev-lat", name: "Elevaciones laterales", notes: "Alt: polea baja", sets: [{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0}] },
    ],
  },
  {
    id: "martes-pierna",
    name: "Martes — Pierna (cuádriceps/glúteos)",
    dayOfWeek: 2,
    exercises: [
      { id: "sentadilla", name: "Sentadilla (barra o prensa)", notes: "Alt: búlgara/goblet", sets: [{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0}] },
      { id: "zancadas", name: "Zancadas", notes: "3×10–12 por pierna", sets: [{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0}] },
      { id: "pm-rumano", name: "Peso muerto rumano", notes: "Alt: buenos días/hiperext", sets: [{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0}] },
      { id: "ext-cuadri", name: "Extensiones de cuádriceps", notes: "Alt: sissy/salto", sets: [{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0}] },
      { id: "curl-fem", name: "Curl femoral", notes: "Alt: nórdico/fitball", sets: [{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0}] },
    ],
  },
  {
    id: "jueves-tiron",
    name: "Jueves — Tirón (espalda/bíceps)",
    dayOfWeek: 4,
    exercises: [
      { id: "dominadas", name: "Dominadas / Jalón al pecho", notes: "3–4×8–12", sets: [{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0}] },
      { id: "remo-libre", name: "Remo con barra o mancuerna", notes: "Alt: máquina", sets: [{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0},{targetReps:10,targetWeight:0}] },
      { id: "remo-polea", name: "Remo en polea baja (sentado)", notes: "Alt: Pendlay/1 mano", sets: [{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0}] },
      { id: "curl-biceps", name: "Curl de bíceps", notes: "Alt: polea/concentrado", sets: [{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0},{targetReps:12,targetWeight:0}] },
      { id: "face-pulls", name: "Face Pulls", notes: "Salud del hombro", sets: [{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0},{targetReps:15,targetWeight:0}] },
    ],
  },
];

/* ========= Helpers ========= */
const fmt = (d: Date) => d.toLocaleString();
const kgToLb = (kg: number) => kg * 2.20462;
const lbToKg = (lb: number) => lb / 2.20462;
const convertWeight = (v: number, from: Unit, to: Unit) => (from === to ? v : from === "kg" ? kgToLb(v) : lbToKg(v));
const humanTime = (sec: number) => `${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}`;

/* ========= App ========= */
export default function GymApp() {
  // Estado persistido (¡con sanitizado!)
  const [templates, setTemplates] = useState<WorkoutTemplate[]>(
    () => sanitizeTemplates(safeLoad(LS_TEMPLATES, null as any))
  );
  const [sessions, setSessions] = useState<WorkoutSession[]>(
    () => sanitizeSessions(safeLoad(LS_SESSIONS, [] as WorkoutSession[]))
  );
  const [settings, setSettings] = useState<SettingsT>(
    () => safeLoad(LS_SETTINGS, { unit: "kg", defaultRestSec: 90, autoStartRest: true, soundOn: true, vibrateOn: true })
  );
  useEffect(() => saveJSON(LS_TEMPLATES, templates), [templates]);
  useEffect(() => saveJSON(LS_SESSIONS, sessions), [sessions]);
  useEffect(() => saveJSON(LS_SETTINGS, settings), [settings]);

  // Tabs
  const [tab, setTab] = useState<"rutina"|"sesion"|"historial"|"ajustes">("rutina");

  // Sesión activa
  const [activeSessionId, setActiveSessionId] = useState<string|null>(null);
  const activeSession = useMemo(() => sessions.find(s => s.id === activeSessionId), [sessions, activeSessionId]);

  // Estado local del editor (zona/ejercicio a añadir)
  const [editorZone, setEditorZone] = useState<keyof typeof CATALOG>('push');
  const [editorExId, setEditorExId] = useState<string>(CATALOG['push'][0]?.id || "");

  // Helpers de edición de sesión (dentro del componente)
  const addExerciseToActive = (exId:string) => {
    if(!activeSession) return;
    let foundName: string | null = null;
    Object.values(CATALOG).forEach(arr => {
      const it = arr.find(x => x.id === exId);
      if(it) foundName = it.name;
    });
    if(!foundName) return;
    const newEx = { exerciseId: exId, exerciseName: foundName!, sets: [{reps:0, weight:0, completedAt:""}] };
    setSessions(prev => prev.map(s => s.id===activeSession.id ? ({...s, exercises:[...s.exercises, newEx]}) : s));
  };
  const removeExerciseFromActive = (exId:string) => {
    if(!activeSession) return;
    setSessions(prev => prev.map(s => s.id===activeSession.id ? ({...s, exercises:s.exercises.filter(e=>e.exerciseId!==exId)}) : s));
  };


  // Plantilla seleccionada
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    const dow = new Date().getDay();
    const match = sampleTemplates.find(t => t.dayOfWeek === dow)?.id || sampleTemplates[0].id;
    return safeLoad(LS_SELECTED_TEMPLATE, match);
  });
  useEffect(() => saveJSON(LS_SELECTED_TEMPLATE, selectedTemplateId), [selectedTemplateId]);

  // Cronómetro + descanso
  const [chronoSec, setChronoSec] = useState(0);
  const [chronoRunning, setChronoRunning] = useState(false);
  const chronoRef = useRef<number|null>(null);
  useEffect(() => {
    if (chronoRunning) chronoRef.current = window.setInterval(() => setChronoSec(s=>s+1), 1000);
    else if (chronoRef.current) { clearInterval(chronoRef.current); chronoRef.current = null; }
    return () => { if (chronoRef.current) clearInterval(chronoRef.current); };
  }, [chronoRunning]);

  const [restSec, setRestSec] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const restRef = useRef<number|null>(null);
  useEffect(() => {
    if (restRunning && restSec > 0) restRef.current = window.setInterval(() => setRestSec(s=>Math.max(0,s-1)), 1000);
    else if (restRef.current) { clearInterval(restRef.current); restRef.current = null; }
    return () => { if (restRef.current) clearInterval(restRef.current); };
  }, [restRunning, restSec]);

  // Beep/Vibración al terminar descanso
  const audioCtxRef = useRef<AudioContext|null>(null);
  function beep() {
    try {
      const Ctx: any = (window as any).AudioContext || (window as any).webkitAudioContext;
      const ctx = audioCtxRef.current || new Ctx(); audioCtxRef.current = ctx;
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.05;
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+0.25);
    } catch {}
  }
  useEffect(() => {
    if (restSec === 0 && restRunning) {
      setRestRunning(false);
      if (settings.soundOn) beep();
      if (settings.vibrateOn) (navigator as any).vibrate?.(40);
    }
  }, [restSec, restRunning, settings.soundOn, settings.vibrateOn]);

  // Acciones de sesión
  function startSession(template?: WorkoutTemplate) {
    const t = template || templates.find(x => x?.id === selectedTemplateId) || templates[0];
    const newSession: WorkoutSession = {
      id: uid(), templateId: t.id, templateName: t.name, startedAt: new Date().toISOString(), unit: settings.unit,
      exercises: t.exercises.map(e => ({
        exerciseId: e.id, exerciseName: e.name,
        sets: e.sets.map(() => ({ reps: 0, weight: convertWeight(e.sets[0]?.targetWeight ?? 0, "kg", settings.unit), completedAt: "" })),
      })),
    };
    setSessions(prev => [newSession, ...prev]); setActiveSessionId(newSession.id);
    setTab("sesion"); setChronoSec(0); setChronoRunning(true);
  }
  function endSession() {
    if (!activeSession) return;
    setSessions(prev => prev.map(s => s.id === activeSession.id ? ({ ...s, endedAt: new Date().toISOString() }) : s));
    setActiveSessionId(null); setChronoRunning(false);
  }
  function updateSet(sessionId: string, exerciseIdx: number, setIdx: number, patch: Partial<PerformedSet>) {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const exercises = s.exercises.slice();
      const ex = { ...exercises[exerciseIdx] };
      const sets = ex.sets.slice();
      sets[setIdx] = { ...sets[setIdx], ...patch };
      ex.sets = sets; exercises[exerciseIdx] = ex;
      return { ...s, exercises };
    }));
  }
  function completeSet(exIdx: number, setIdx: number) {
    if (!activeSession) return;
    updateSet(activeSession.id, exIdx, setIdx, { completedAt: new Date().toISOString() });
    if (settings.autoStartRest) { setRestSec(settings.defaultRestSec); setRestRunning(true); }
  }
  function bestWeight(exerciseId: string, excludeSessionId?: string) {
    let best = 0;
    sessions.forEach(s => {
      if (excludeSessionId && s.id === excludeSessionId) return;
      const ex = s.exercises.find(e => e.exerciseId === exerciseId);
      if (!ex) return;
      ex.sets.forEach(st => { if (st.completedAt) best = Math.max(best, st.weight); });
    });
    return best;
  }

  /* ===== UI helpers/atoms ===== */
  const Pill: React.FC<React.PropsWithChildren> = ({ children }) => (
    <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium">{children}</span>
  );
  const NumberInput: React.FC<{ value:number; onChange:(v:number)=>void; step?:number; min?:number }> = ({ value, onChange, step=1, min=0 }) => (
    <div className="flex items-center gap-2">
      <button className="border rounded-xl h-11 w-11 flex items-center justify-center" onClick={()=>onChange(Math.max(min, Number((value-step).toFixed(2))))} aria-label="decrementar"><Minus className="w-4 h-4"/></button>
      <input className="w-20 h-11 text-center border rounded-xl p-1" type="number" inputMode="numeric" pattern="[0-9]*" value={Number(value.toFixed(2))} onChange={e=>onChange(Number(e.target.value))} step={step} min={min}/>
      <button className="border rounded-xl h-11 w-11 flex items-center justify-center" onClick={()=>onChange(Number((value+step).toFixed(2)))} aria-label="incrementar"><Plus className="w-4 h-4"/></button>
    </div>
  );
  const HeaderBar: React.FC = () => (
    <div className="sticky top-0 z-20 backdrop-blur bg-white/70 dark:bg-neutral-900/70 border-b border-neutral-200/70 dark:border-neutral-800/70">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-6 h-6 text-emerald-600"/><h1 className="text-xl md:text-2xl font-bold">Gym App</h1>
          <Pill>{new Date().toLocaleDateString()}</Pill>
        </div>
        <div className="flex items-center gap-2">
          <button className={`h-10 rounded-xl px-3 py-2 border flex items-center gap-2 ${chronoRunning ? "bg-emerald-600 text-white border-emerald-600" : "bg-white/60"}`} onClick={()=>setChronoRunning(r=>!r)} aria-label="Cronómetro">
            {chronoRunning ? <Pause className="w-4 h-4"/> : <Play className="w-4 h-4"/>}
            <span className="tabular-nums">{humanTime(chronoSec)}</span>
          </button>
          <button className="h-10 rounded-xl px-3 py-2 border" onClick={()=>{ setChronoSec(0); setChronoRunning(false); }} aria-label="Reset cronómetro"><RotateCcw className="w-4 h-4"/></button>
          <div className="w-px h-6 bg-neutral-200 mx-2" />
          <button className={`h-10 rounded-xl px-3 py-2 border flex items-center gap-2 ${restRunning ? "bg-emerald-600 text-white border-emerald-600" : "bg-white/60"}`} onClick={()=>{ if (!restRunning) setRestSec(p=>p>0?p:settings.defaultRestSec); setRestRunning(r=>!r); }} aria-label="Descanso">
            <TimerReset className="w-4 h-4"/><span className="tabular-nums">{humanTime(restSec)}</span>
          </button>
        </div>
      </div>
    </div>
  );
  const ExerciseCard: React.FC<{ e:ExerciseTemplate }> = ({ e }) => (
    <motion.div layout className="rounded-2xl border p-4 shadow-sm bg-white/80 dark:bg-neutral-900/60">
      <div className="flex items-center justify-between">
        <div><h3 className="font-semibold text-lg">{e.name}</h3>{e.notes && <p className="text-sm text-neutral-500 dark:text-neutral-400">{e.notes}</p>}</div>
        <Pill>{e.sets.length} series</Pill>
      </div>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
        {e.sets.map((s,i)=>(
          <div key={i} className="border rounded-xl p-3 flex items-center justify-between gap-2">
            <div className="text-sm">Serie {i+1}</div>
            <div className="text-sm opacity-70">Objetivo: {s.targetReps} x {s.targetWeight}{settings.unit}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
  const ActiveExerciseCard: React.FC<{ exIdx:number }> = ({ exIdx }) => {
    if (!activeSession) return null;
    const ex = activeSession.exercises[exIdx];
    const prevBest = bestWeight(ex.exerciseId, activeSession.id);
    return (
      <motion.div layout className="rounded-2xl border p-4 shadow-sm bg-white/80 dark:bg-neutral-900/60">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg flex items-center gap-2">{ex.exerciseName}
            <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">PB prev.: {prevBest.toFixed(2)}{settings.unit}</span>
          </h3>
        </div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          {ex.sets.map((s,i)=>{
            const isPR = !!s.completedAt && s.weight > prevBest;
            return (
              <div key={i} className={`rounded-xl p-3 border flex flex-col gap-2 ${s.completedAt ? "bg-emerald-50/60" : ""}`}>
                <div className="flex items-center justify-between">
                  <div className="font-medium">Serie {i+1}</div>
                  <div className="flex items-center gap-2">
                    {isPR && <span className="inline-flex items-center gap-1 text-emerald-700 text-xs"><Trophy className="w-4 h-4"/> PR</span>}
                    {s.completedAt && <span className="inline-flex items-center gap-1 text-green-700 text-xs"><CheckCircle2 className="w-4 h-4"/> Hecha</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-sm opacity-70 w-16">Reps</div>
                  <NumberInput value={s.reps} onChange={v=>updateSet(activeSession.id!, exIdx, i, { reps: Math.max(0, Math.round(v)) })} step={1}/>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-sm opacity-70 w-16">Peso</div>
                  <NumberInput value={s.weight} onChange={v=>updateSet(activeSession.id!, exIdx, i, { weight: Math.max(0, Number(v.toFixed(2))) })} step={settings.unit==="kg"?2.5:5}/>
                  <span className="text-sm opacity-70">{settings.unit}</span>
                </div>
                <div className="flex items-center gap-2">
                  {!s.completedAt ? (
                    <button className="rounded-xl px-3 py-2 border bg-emerald-600 text-white border-emerald-600" onClick={()=>completeSet(exIdx,i)}>
                      <CheckCircle2 className="w-4 h-4"/> Marcar completa
                    </button>
                  ) : (
                    <button className="rounded-xl px-3 py-2 border" onClick={()=>updateSet(activeSession.id!, exIdx, i, { completedAt: "" })}>Deshacer</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  };
  const SessionSummary: React.FC = () => {
    if (!activeSession) return null;
    const totalVolume = activeSession.exercises.reduce((a,ex)=>a+ex.sets.reduce((x,s)=>x+s.weight*s.reps,0),0);
    return (
      <div className="rounded-2xl border p-4 bg-white/80 dark:bg-neutral-900/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><Activity className="w-5 h-5 text-emerald-700"/><h3 className="font-semibold">Resumen</h3></div>
          <div className="text-sm opacity-70">{activeSession.templateName || "Sesión"}</div>
        </div>
        <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="rounded-xl border p-3"><div className="opacity-60">Inicio</div><div className="font-medium">{fmt(new Date(activeSession.startedAt))}</div></div>
          <div className="rounded-xl border p-3"><div className="opacity-60">Duración</div><div className="font-medium">{humanTime(chronoSec)}</div></div>
          <div className="rounded-xl border p-3"><div className="opacity-60">Volumen</div><div className="font-medium">{totalVolume.toFixed(0)} {settings.unit}·rep</div></div>
          <div className="rounded-xl border p-3"><div className="opacity-60">Series</div><div className="font-medium">{activeSession.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.completedAt).length,0)} / {activeSession.exercises.reduce((a,e)=>a+e.sets.length,0)}</div></div>
        </div>
      </div>
    );
  };
  const ExerciseHistoryPanel: React.FC<{ templates: WorkoutTemplate[]; sessions: WorkoutSession[] }> = ({ templates, sessions }) => {
    const allExercises = useMemo(() => {
      const map = new Map<string,string>();
      templates.forEach(t => t.exercises.forEach(e => map.set(e.id, e.name)));
      sessions.forEach(s => s.exercises.forEach(e => map.set(e.exerciseId, e.exerciseName)));
      return Array.from(map.entries()).map(([id,name])=>({id,name})).sort((a,b)=>a.name.localeCompare(b.name));
    }, [templates, sessions]);
    const [exerciseId, setExerciseId] = useState<string>(allExercises[0]?.id || "");
    const [mode, setMode] = useState<"weight"|"volume">("weight");
    const data = useMemo(() => {
      const rows: {date:string; value:number}[] = [];
      sessions.slice().reverse().forEach(s => {
        const ex = s.exercises.find(e => e.exerciseId === exerciseId);
        if (!ex) return;
        const completed = ex.sets.filter(x => x.completedAt);
        if (completed.length === 0) return;
        const val = mode==="weight" ? Math.max(...completed.map(x=>x.weight)) : completed.reduce((a,x)=>a+x.weight*x.reps,0);
        rows.push({ date: new Date(s.startedAt).toLocaleDateString(), value: Number(val.toFixed(2)) });
      });
      return rows.slice(-12);
    }, [sessions, exerciseId, mode]);
    useEffect(() => { if (!exerciseId && allExercises[0]) setExerciseId(allExercises[0].id); }, [allExercises, exerciseId]);
    return (
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="opacity-70 text-sm">Ejercicio</label>
            <select className="border rounded-xl px-3 py-2" value={exerciseId} onChange={e=>setExerciseId(e.target.value)}>
              {allExercises.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button className={`rounded-2xl px-3 py-2 border ${mode==='weight' ? 'bg-emerald-600 text-white border-emerald-600' : ''}`} onClick={()=>setMode('weight')}>Mejor peso</button>
            <button className={`rounded-2xl px-3 py-2 border ${mode==='volume' ? 'bg-emerald-600 text-white border-emerald-600' : ''}`} onClick={()=>setMode('volume')}>Volumen (peso×reps)</button>
          </div>
        </div>
        <div className="w-full h-64">
          {data.length>0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" dot />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-sm opacity-70 border rounded-xl h-full flex items-center justify-center">Sin datos suficientes todavía.</div>
          )}
        </div>
      </div>
    );
  };
  const MobileActions: React.FC = () => tab!=="sesion" ? null : (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t bg-white/90 dark:bg-neutral-900/90 backdrop-blur px-4 py-3 flex items-center justify-between gap-2" style={{paddingBottom:'calc(env(safe-area-inset-bottom) + 12px)'}}>
      <button className="flex-1 rounded-xl h-12 border" onClick={()=>{ setRestSec(settings.defaultRestSec); setRestRunning(true); }}>
        <div className="flex items-center justify-center gap-2"><TimerReset className="w-5 h-5"/>Descanso ({settings.defaultRestSec}s)</div>
      </button>
      <button className="flex-1 rounded-xl h-12 border bg-emerald-600 text-white border-emerald-600" onClick={()=>{ if (confirm('¿Terminar sesión?')) endSession(); }}>
        Terminar
      </button>
    </div>
  );

  const currentTemplate = (templates.find(t=>t?.id===selectedTemplateId) ?? templates[0]);

  /* ===== UI ===== */
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-white dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950 text-neutral-900 dark:text-neutral-100">
      <HeaderBar />
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6 pb-28">
        <div className="flex gap-2 flex-wrap">
          <button className={`rounded-2xl px-4 py-2 border ${tab==='rutina' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white/60'}`} onClick={()=>setTab('rutina')}>Rutina</button>
          <button className={`rounded-2xl px-4 py-2 border ${tab==='sesion' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white/60'}`} onClick={()=>setTab('sesion')}>Sesión</button>
          <button className={`rounded-2xl px-4 py-2 border ${tab==='historial' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white/60'}`} onClick={()=>setTab('historial')}>Historial</button>
          <button className={`rounded-2xl px-4 py-2 border ${tab==='ajustes' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white/60'}`} onClick={()=>setTab('ajustes')}>Ajustes</button>
        </div>

        {tab==="rutina" && (
          <div className="space-y-4">
            <div className="rounded-2xl border p-4 flex flex-col md:flex-row md:items-center gap-3 justify-between bg-white/80 dark:bg-neutral-900/60">
              <div className="flex items-center gap-3">
                <label className="text-sm opacity-70">Plantilla</label>
                <select className="border rounded-xl px-3 py-2" value={selectedTemplateId} onChange={e=>setSelectedTemplateId(e.target.value)}>
                  {templates.filter(Boolean).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl h-11 px-4 border bg-emerald-600 text-white border-emerald-600 shadow-sm hover:opacity-95 active:opacity-90" onClick={()=>startSession()}>
                  <Play className="w-4 h-4"/><span className="hidden sm:inline">Empezar sesión</span>
                </button>
              </div>
            </div>

            <div className="grid gap-3">
              {currentTemplate?.exercises.map((e)=> <ExerciseCard key={e.id} e={e} /> )}
            </div>
          </div>
        )}

        {tab==="sesion" && (
          <div className="space-y-4">
            {!activeSession && (
              <div className="rounded-2xl border p-6 text-center bg-white/80 dark:bg-neutral-900/60">
                <p className="mb-3">No hay sesión activa.</p>
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl h-11 px-4 border bg-emerald-600 text-white border-emerald-600 shadow-sm hover:opacity-95 active:opacity-90" onClick={()=>startSession()}>Iniciar desde plantilla</button>
              </div>
            )}
            {activeSession && (
              <>
                <SessionSummary />
                {/* === Editor de sesión (nombre + ejercicios) === */}
                <div className="rounded-2xl border p-4 bg-white/80 dark:bg-neutral-900/60">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="font-semibold">Editar sesión</h3>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="text-sm opacity-70">Nombre de la sesión</label>
                      <input
                        className="mt-1 w-full rounded-xl border px-3 py-2 bg-white/70 dark:bg-neutral-900/60"
                        value={activeSession?.templateName || ""}
                        placeholder="Ej. Push Day"
                        onChange={(e)=>{
                          const v = e.target.value;
                          if(!activeSession) return;
                          setSessions(prev => prev.map(s => s.id===activeSession.id ? ({...s, templateName: v}) : s));
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-sm opacity-70">Añadir ejercicio</label>
                      <div className="mt-1 flex flex-col md:flex-row gap-2">
                        <select className="rounded-xl border px-3 py-2 flex-1" value={editorZone} onChange={e=>{
                          const z = e.target.value as keyof typeof CATALOG;
                          setEditorZone(z);
                          setEditorExId(CATALOG[z][0]?.id || "");
                        }}>
                          {Object.entries(ZONE_LABEL).map(([k,v]) => (<option key={k} value={k}>{v}</option>))}
                        </select>
                        <select className="rounded-xl border px-3 py-2 flex-1" value={editorExId} onChange={e=>setEditorExId(e.target.value)}>
                          {(CATALOG[editorZone] || []).map(it => (<option key={it.id} value={it.id}>{it.name}</option>))}
                        </select>
                        <button
                          className="rounded-xl px-3 py-2 border bg-emerald-600 text-white border-emerald-600"
                          onClick={()=>{ if(editorExId) addExerciseToActive(editorExId); }}
                        >Agregar</button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="text-sm opacity-70 mb-2">Ejercicios en esta sesión</div>
                    <div className="grid gap-2">
                      {activeSession?.exercises.map(ex => (
                        <div key={ex.exerciseId} className="flex items-center justify-between rounded-xl border px-3 py-2">
                          <div className="text-sm">{ex.exerciseName}</div>
                          <button className="text-red-600 text-sm" onClick={()=>removeExerciseFromActive(ex.exerciseId)}>Quitar</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
<div className="grid gap-3">
                  {activeSession.exercises.map((_,i)=> <ActiveExerciseCard key={i} exIdx={i} /> )}
                </div>

                <div className="hidden md:flex items-center justify-between gap-2">
                  <button className="rounded-2xl px-4 py-2 border" onClick={()=>{ setRestSec(settings.defaultRestSec); setRestRunning(true); }}>Descanso rápido ({settings.defaultRestSec}s)</button>
                  <button className="rounded-2xl px-4 py-2 border bg-emerald-600 text-white border-emerald-600" onClick={()=>{ if (confirm('¿Terminar sesión?')) endSession(); }}>Terminar sesión</button>
                </div>
              </>
            )}
          </div>
        )}

        {tab==="historial" && (
          <div className="space-y-4">
            <div className="rounded-2xl border p-4 bg-white/80 dark:bg-neutral-900/60">
              <h3 className="font-semibold mb-2 flex items-center gap-2"><History className="w-5 h-5 text-emerald-700"/> Progreso por ejercicio</h3>
              <ExerciseHistoryPanel templates={templates} sessions={sessions} />
            </div>
          </div>
        )}

        {tab==="ajustes" && (
          <div className="space-y-4">
            <div className="rounded-2xl border p-4 bg-white/80 dark:bg-neutral-900/60">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Settings className="w-5 h-5 text-emerald-700"/> Preferencias</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex items-center justify-between gap-3">
                  <label className="opacity-70">Unidad</label>
                  <select className="border rounded-xl px-3 py-2" value={settings.unit} onChange={e=>setSettings(s=>({...s, unit: e.target.value as Unit}))}>
                    <option value="kg">kg</option><option value="lb">lb</option>
                  </select>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="opacity-70">Descanso por defecto (s)</label>
                  <NumberInput value={settings.defaultRestSec} onChange={v=>setSettings(s=>({...s, defaultRestSec: Math.max(0, Math.round(v))}))} step={5}/>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="opacity-70">Auto iniciar descanso</label>
                  <button className="rounded-xl px-3 py-2 border" onClick={()=>setSettings(s=>({...s, autoStartRest: !s.autoStartRest}))}>{settings.autoStartRest ? 'Sí' : 'No'}</button>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="opacity-70">Sonido al terminar descanso</label>
                  <button className="rounded-xl px-3 py-2 border" onClick={()=>setSettings(s=>({...s, soundOn: !s.soundOn}))}>{settings.soundOn ? 'Activado' : 'Silenciado'}</button>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="opacity-70">Vibración al terminar descanso</label>
                  <button className="rounded-xl px-3 py-2 border" onClick={()=>setSettings(s=>({...s, vibrateOn: !s.vibrateOn}))}>{settings.vibrateOn ? 'Activada' : 'Desactivada'}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="text-xs opacity-60 text-center py-6">©2025 GymApp by Gonzalo Docal</footer>
      </div>

      <MobileActions />
    </div>
  );
}

