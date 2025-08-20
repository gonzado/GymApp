import type { ZoneKey } from "../types";

export type CatalogItem = { id: string; name: string; notes?: string };
const id = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const CATALOG: Record<ZoneKey, CatalogItem[]> = {
  push: [
    "Press de banca con barra","Press de banca con mancuernas","Press inclinado con mancuernas",
    "Press militar con barra","Press de hombros con mancuernas","Fondos en paralelas",
    "Press en máquina pecho sentado","Aperturas con mancuernas","Elevaciones laterales",
    "Press Arnold","Extension de tríceps en polea","Press francés (barra Z)"
  ].map(n => ({ id: id(n), name: n })),
  pull: [
    "Dominadas pronas","Dominadas supinas","Jalón al pecho","Remo con barra","Remo con mancuernas",
    "Remo en polea baja","Remo en máquina Hammer","Face pulls","Pullover en polea",
    "Encogimientos de trapecio con mancuernas","Curl bíceps con barra","Curl alterno con mancuernas"
  ].map(n => ({ id: id(n), name: n })),
  legs: [
    "Sentadilla trasera","Sentadilla frontal","Prensa de piernas","Peso muerto rumano","Zancadas con mancuernas",
    "Sentadilla búlgara","Hip thrust","Extensión de cuádriceps","Curl femoral tumbado","Curl femoral sentado",
    "Elevación de gemelos de pie","Elevación de gemelos sentado"
  ].map(n => ({ id: id(n), name: n })),
  core: [
    "Plancha","Plancha lateral","Crunch en máquina","Crunch en suelo","Elevaciones de piernas colgado",
    "Rueda abdominal (ab wheel)","Pallof press","Dead bug","Mountain climbers","Farmer walk"
  ].map(n => ({ id: id(n), name: n })),
  conditioning: [
    "Cinta: HIIT 1' alto / 2' bajo","Elíptica: intervalos","Bici: sprints","Remoergómetro: intervalos",
    "Burpees","Jumping jacks","Ski-erg: intervalos","Comba","Battle ropes","Sled push"
  ].map(n => ({ id: id(n), name: n })),
};

export const ZONE_LABEL: Record<ZoneKey,string> = {
  push: "Empuje (pecho/hombro/tríceps)",
  pull: "Tirón (espalda/bíceps)",
  legs: "Pierna (cuádriceps/glúteos/isquios)",
  core: "Core",
  conditioning: "Acondicionamiento",
};
