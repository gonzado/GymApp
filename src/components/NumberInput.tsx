import React from "react";
import { Minus, Plus } from "lucide-react";

export default function NumberInput({ value, onChange, step=1, min=0 }:{
  value: number; onChange:(v:number)=>void; step?:number; min?:number;
}) {
  return (
    <div className="flex items-center gap-2">
      <button className="border rounded-xl h-11 w-11 flex items-center justify-center"
        onClick={() => onChange(Math.max(min, Number((value - step).toFixed(2))))} aria-label="decrementar">
        <Minus className="w-4 h-4"/>
      </button>
      <input className="w-20 h-11 text-center border rounded-xl p-1" type="number"
        inputMode="numeric" pattern="[0-9]*" value={Number(value.toFixed(2))}
        onChange={e => onChange(Number(e.target.value))} step={step} min={min}/>
      <button className="border rounded-xl h-11 w-11 flex items-center justify-center"
        onClick={() => onChange(Number((value + step).toFixed(2)))} aria-label="incrementar">
        <Plus className="w-4 h-4"/>
      </button>
    </div>
  );
}
