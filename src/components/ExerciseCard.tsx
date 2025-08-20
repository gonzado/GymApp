import React from "react";
import type { ExerciseTemplate, Unit } from "../types";

export default function ExerciseCard({ e, unit }:{ e: ExerciseTemplate; unit: Unit }) {
  return (
    <div className="rounded-2xl border p-4 shadow-sm bg-white/80 dark:bg-neutral-900/60">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">{e.name}</h3>
          {e.notes && <p className="text-sm text-neutral-500 dark:text-neutral-400">{e.notes}</p>}
        </div>
        <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium">{e.sets.length} series</span>
      </div>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
        {e.sets.map((s, i) => (
          <div key={i} className="border rounded-xl p-3 flex items-center justify-between gap-2">
            <div className="text-sm">Serie {i+1}</div>
            <div className="text-sm opacity-70">Objetivo: {s.targetReps} x {s.targetWeight}{unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
