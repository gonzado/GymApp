export const LS_KEYS = {
    templates: "gym.templates.v1",
    sessions: "gym.sessions.v1",
    settings: "gym.settings.v1",
    selectedTemplateId: "gym.selectedTemplateId",
  };
  
  export function loadJSON<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  
  export function saveJSON<T>(key: string, value: T) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  