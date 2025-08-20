export type Unit = "kg" | "lb";

export type SetTemplate = { targetReps: number; targetWeight: number };
export type ExerciseTemplate = { id: string; name: string; notes?: string; sets: SetTemplate[] };

export type WorkoutTemplate = { id: string; name: string; dayOfWeek?: number; exercises: ExerciseTemplate[] };

export type PerformedSet = { reps: number; weight: number; rpe?: number; completedAt: string };
export type ExerciseSession = { exerciseId: string; exerciseName: string; sets: PerformedSet[] };

export type WorkoutSession = {
  id: string;
  templateId?: string;
  templateName?: string;
  startedAt: string;
  endedAt?: string;
  unit: Unit;
  notes?: string;
  exercises: ExerciseSession[];
};

export type Settings = { unit: Unit; defaultRestSec: number; autoStartRest: boolean; soundOn: boolean; vibrateOn: boolean };

export type ZoneKey = "push" | "pull" | "legs" | "core" | "conditioning";
