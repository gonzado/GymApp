import type { Unit } from "../types";

export const fmt = (d: Date) => d.toLocaleString();
export const todayDow = () => new Date().getDay();
export const uid = () => Math.random().toString(36).slice(2);

export function kgToLb(kg: number) { return kg * 2.20462; }
export function lbToKg(lb: number) { return lb / 2.20462; }
export function convertWeight(value: number, from: Unit, to: Unit) {
  if (from === to) return value;
  return from === "kg" ? kgToLb(value) : lbToKg(value);
}

export function humanTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
