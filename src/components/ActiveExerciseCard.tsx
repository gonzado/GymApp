import React from "react";
import type { WorkoutSession, Unit } from "../types";
import NumberInput from "./NumberInput";
import { CheckCircle2, Trophy } from "lucide-react";

export default function ActiveExerciseCard({
  session, exIdx, unit, prevBest, updateSet, completeSet
}:{
  session: WorkoutSession; exIdx: number; unit: Unit; prevBest: number;
  updateSet: (sessionId: string, exerciseIdx: number, setIdx: number, patch: any)=>void;
  completeSet: (exerciseIdx:number, setIdx:number)=>void;
}) {
  const ex = session.exercises[exIdx];
  return (
    <div className="rounded-2xl border p-4 shadow-sm bg-white/80 dark:bg-neutral-900/60">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg flex items-center gap-2">{ex.exerciseName}
          <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
            PB prev.: {prevBest.toFixed(2)}{unit}
          </span>
        </h3>
        <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium">Series: {ex.sets.length}</span>
      </div>
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {ex.sets.map((s, i) => {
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
                <NumberInput value={s.reps} onChange={(v)=>updateSet(session.id, exIdx, i, { reps: Math.max(0, Math.round(v)) })} step={1} />
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm opacity-70 w-16">Peso</div>
                <NumberInput value={s.weight} onChange={(v)=>updateSet(session.id, exIdx, i, { weight: Math.max(0, Number(v.toFixed(2))) })} step={unit === "kg" ? 2.5 : 5} />
                <span className="text-sm opacity-70">{unit}</span>
              </div>
              <div className="flex items-center gap-2">
                {!s.completedAt ? (
                  <button className="rounded-xl px-3 py-2 border bg-emerald-600 text-white border-emerald-600" onClick={()=>completeSet(exIdx, i)}>
                    Marcar completa
                  </button>
                ) : (
                  <button className="rounded-xl px-3 py-2 border" onClick={()=>updateSet(session.id, exIdx, i, { completedAt: "" })}>Deshacer</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
