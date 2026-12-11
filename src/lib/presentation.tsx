import { createContext, useContext } from "react";
export interface PresentationSettings {
  bingoIntervalMs: 2000 | 2500 | 3000 | 4000 | 5000;
  bingoMaxNumber: 75 | 90;
  diceDynamic: boolean;
  diceAuto: boolean;
  diceIntervalSeconds: number;
}
export const DEFAULT_PRESENTATION_SETTINGS: PresentationSettings = {
  bingoIntervalMs: 2000,
  bingoMaxNumber: 75,
  diceDynamic: true,
  diceAuto: true,
  diceIntervalSeconds: 20,
};
export const SETTINGS_SLIDE_ID = "__presentation_settings";
export function parsePresentationSettings(raw?: string): PresentationSettings {
  try {
    const p = JSON.parse(raw || "{}");
    return {
      bingoIntervalMs: [2000, 2500, 3000, 4000, 5000].includes(
        p.bingoIntervalMs,
      )
        ? p.bingoIntervalMs
        : 2000,
      bingoMaxNumber: p.bingoMaxNumber === 90 ? 90 : 75,
      diceDynamic: typeof p.diceDynamic === "boolean" ? p.diceDynamic : true,
      diceAuto: typeof p.diceAuto === "boolean" ? p.diceAuto : true,
      diceIntervalSeconds:
        typeof p.diceIntervalSeconds === "number" &&
        Number.isFinite(p.diceIntervalSeconds)
          ? Math.min(60, Math.max(3, p.diceIntervalSeconds))
          : 20,
    };
  } catch {
    return { ...DEFAULT_PRESENTATION_SETTINGS };
  }
}
export const PresentationContext = createContext({
  controlsVisible: true,
  shortcutsEnabled: true,
  settings: DEFAULT_PRESENTATION_SETTINGS,
  updateSettings: (_patch: Partial<PresentationSettings>) => {},
});
export const usePresentation = () => useContext(PresentationContext);
export const slideMotion = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 55 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -55 }),
};
