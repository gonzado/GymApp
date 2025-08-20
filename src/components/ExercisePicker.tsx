import React, { useMemo, useState } from "react";
import type { ExerciseTemplate, ZoneKey } from "../types";
import { CATALOG, ZONE_LABEL } from "../data/catalog";

const defaultSets = () => [
  { targetReps: 10, targetWeight: 0 },
  { targetReps: 10, targetWeight: 0 },
  { targetReps: 10, targetWeight: 0 },
];

export default function ExercisePicker({
  open, onClose, zone, initial, onApply,
}:{
  open: boolean; onClose: () => void; zone: ZoneKey;
  initial: ExerciseTemplate[]; onApply: (replaced: ExerciseTemplate[]) => void;
}) {
  const [tab, setTab] = useState<ZoneKey>(zone);
  const [query, setQuery] = useState("");
  const initialIds = useMemo(()=> new Set(initial.map(e=>e.id)), [initial]);
  const [selected, setSelected] = useState<Set<string>>(new Set(initial.map(e=>e.id)));

  const items = useMemo(()=>{
    const list = CATALOG[tab];
    if (!query) return list;
    const q = query.toLowerCase();
    return list.filter(x => x.name.toLowerCase().includes(q));
  }, [tab, query]);

  if (!open) return null;

  function toggle(id:string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function apply() {
    const combined = new Map<string,string>();
    (["push","pull","legs","core","conditioning"] as ZoneKey[]).forEach(z => {
      CATALOG[z].forEach(x => combined.set(x.id, x.name));
    });
    const chosen: ExerciseTemplate[] = Array.from(selected).map(id => ({
      id, name: combined.get(id)!, notes: "", sets: defaultSets(),
    }));
    onApply(chosen);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/30" onClick={onClose}/>
      <div className="absolute bottom-0 inset-x-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[800px] bg-white dark:bg-neutral-900 rounded-t-2xl md:rounded-2xl border shadow-lg max-h-[90vh] overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-2">
          <h3 className="font-semibold">Selecciona ejercicios</h3>
          <button className="rounded-xl px-3 py-1.5 border" onClick={onClose}>Cerrar</button>
        </div>
        <div className="p-3 border-b flex items-center gap-2 overflow-x-auto">
          {(["push","pull","legs","core","conditioning"] as ZoneKey[]).map(z => (
            <button key={z} className={`rounded-full px-3 py-1.5 border whitespace-nowrap ${tab===z ? 'bg-emerald-600 text-white border-emerald-600' : ''}`} onClick={()=>setTab(z)}>
              {ZONE_LABEL[z]}
            </button>
          ))}
        </div>
        <div className="p-3 flex items-center gap-2 border-b">
          <input className="border rounded-xl px-3 py-2 w-full" placeholder="Buscar ejercicio..." value={query} onChange={e=>setQuery(e.target.value)} />
          <span className="text-sm opacity-70">Seleccionados: {selected.size}</span>
        </div>
        <div className="p-3 overflow-auto" style={{maxHeight: "60vh"}}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {items.map(it => {
              const checked = selected.has(it.id);
              return (
                <label key={it.id} className={`border rounded-xl px-3 py-2 flex items-center justify-between gap-2 ${checked ? 'bg-emerald-50 border-emerald-300' : ''}`}>
                  <span className="text-sm">{it.name}</span>
                  <input type="checkbox" checked={checked} onChange={()=>toggle(it.id)} />
                </label>
              );
            })}
          </div>
        </div>
        <div className="p-3 border-t flex items-center justify-end gap-2">
          <button className="rounded-xl px-4 py-2 border" onClick={onClose}>Cancelar</button>
          <button className="rounded-xl px-4 py-2 border bg-emerald-600 text-white border-emerald-600" onClick={apply}>Aplicar cambios</button>
        </div>
      </div>
    </div>
  );
}
