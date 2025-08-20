import React from "react";
import type { WorkoutSession, Unit } from "../types";
import { Activity } from "lucide-react";
import { humanTime, fmt } from "../utils/helpers";

export default function SessionSummary({ session, chronoSec, unit }:{
  session: WorkoutSession; chronoSec:number; unit:Unit;
}) {
  const totalVolume = session.exercises.reduce((acc, ex) => acc + ex.sets.reduce((a,s) => a + s.weight * s.reps, 0), 0);
  return (
    <div className="rounded-2xl border p-4 bg-white/80 dark:bg-neutral-900/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Activity className="w-5 h-5 text-emerald-700"/><h3 className="font-semibold">Resumen</h3></div>
        <div className="text-sm opacity-70">{session.templateName || "Sesión"}</div>
      </div>
      <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div className="rounded-xl border p-3"><div className="opacity-60">Inicio</div><div className="font-medium">{fmt(new Date(session.startedAt))}</div></div>
        <div className="rounded-xl border p-3"><div className="opacity-60">Duración</div><div className="font-medium">{humanTime(chronoSec)}</div></div>
        <div className="rounded-xl border p-3"><div className="opacity-60">Volumen</div><div className="font-medium">{totalVolume.toFixed(0)} {unit}·rep</div></div>
        <div className="rounded-xl border p-3"><div className="opacity-60">Series</div><div className="font-medium">{session.exercises.reduce((a,ex)=> a + ex.sets.filter(s=>s.completedAt).length, 0)} / {session.exercises.reduce((a,ex)=> a + ex.sets.length, 0)}</div></div>
      </div>
    </div>
  );
}
