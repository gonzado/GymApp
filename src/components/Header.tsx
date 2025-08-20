import React from "react";
import { Dumbbell, Play, Pause, RotateCcw, TimerReset } from "lucide-react";
import { humanTime } from "../utils/helpers";

export default function Header({
  chronoSec, chronoRunning, setChronoRunning, resetChrono,
  restSec, restRunning, setRestSec, setRestRunning, defaultRestSec,
}:{
  chronoSec:number; chronoRunning:boolean; setChronoRunning:(v:boolean)=>void; resetChrono:()=>void;
  restSec:number; restRunning:boolean; setRestSec:(v:number)=>void; setRestRunning:(v:boolean)=>void; defaultRestSec:number;
}) {
  return (
    <div className="sticky top-0 z-20 backdrop-blur bg-white/70 dark:bg-neutral-900/70 border-b border-neutral-200/70 dark:border-neutral-800/70">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-6 h-6 text-emerald-600"/>
          <h1 className="text-xl md:text-2xl font-bold">Gym App</h1>
          <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium">
            {new Date().toLocaleDateString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            className={`h-10 rounded-xl px-3 py-2 border flex items-center gap-2 ${chronoRunning ? "bg-emerald-600 text-white border-emerald-600" : "bg-white/60"}`}
            onClick={() => setChronoRunning(!chronoRunning)} aria-label="Cronómetro">
            {chronoRunning ? <Pause className="w-4 h-4"/> : <Play className="w-4 h-4"/>}
            <span className="tabular-nums">{humanTime(chronoSec)}</span>
          </button>
          <button className="h-10 rounded-xl px-3 py-2 border" onClick={resetChrono} aria-label="Reset cronómetro">
            <RotateCcw className="w-4 h-4"/>
          </button>
          <div className="w-px h-6 bg-neutral-200 mx-2" />
          <button
            className={`h-10 rounded-xl px-3 py-2 border flex items-center gap-2 ${restRunning ? "bg-emerald-600 text-white border-emerald-600" : "bg-white/60"}`}
            onClick={() => { if (!restRunning) setRestSec(defaultRestSec); setRestRunning(!restRunning); }}
            aria-label="Descanso">
            <TimerReset className="w-4 h-4"/>
            <span className="tabular-nums">{humanTime(restSec)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
