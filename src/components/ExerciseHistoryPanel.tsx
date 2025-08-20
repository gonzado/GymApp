import React, { useEffect, useMemo, useState } from "react";
import type { WorkoutSession, WorkoutTemplate } from "../types";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function ExerciseHistoryPanel({ templates, sessions }:{
  templates: WorkoutTemplate[]; sessions: WorkoutSession[];
}) {
  const allExercises = useMemo(() => {
    const map = new Map<string, string>();
    templates.forEach(t => t.exercises.forEach(e => map.set(e.id, e.name)));
    sessions.forEach(s => s.exercises.forEach(e => map.set(e.exerciseId, e.exerciseName)));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name })).sort((a,b)=>a.name.localeCompare(b.name));
  }, [templates, sessions]);

  const [exerciseId, setExerciseId] = useState<string>(allExercises[0]?.id || "");
  const [mode, setMode] = useState<"weight" | "volume">("weight");

  const data = useMemo(() => {
    const rows: { date: string; value: number }[] = [];
    sessions.slice().reverse().forEach(s => {
      const ex = s.exercises.find(e => e.exerciseId === exerciseId);
      if (!ex) return;
      const completed = ex.sets.filter(x => x.completedAt);
      if (completed.length === 0) return;
      const val = mode === "weight"
        ? Math.max(...completed.map(x => x.weight))
        : completed.reduce((acc, x) => acc + x.weight * x.reps, 0);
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
        {data.length > 0 ? (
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
}
