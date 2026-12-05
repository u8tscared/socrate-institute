import type { ShotId } from "./shots";
import peakScript from "./peak-end.script.json";
import peakAudio from "./peak-end.audio.json";

/* ==========================================================================
   Le format « leçon narrée » de la Socrate Academy.
   Une leçon = un fichier texte (<id>.script.json) : des séquences, phrase par
   phrase, en anglais et en français. Le script scripts/studio-voice.py en tire
   les voix et le minutage (<id>.audio.json). Les plans animés viennent de la
   bibliothèque (shots.tsx). Les séquences « pauline » sont des emplacements
   pour une courte vidéo de la fondatrice, avec son texte prêt à lire.
   ========================================================================== */

export type Lang = "en" | "fr";
export type T = Record<Lang, string>;
export interface Line { en: string; fr: string }
export interface SceneSeg { id: string; kind: "scene"; scene: ShotId; chapter: T; lines: Line[] }
export interface QuizSeg { id: string; kind: "quiz"; scene: ShotId; chapter: T; lines: Line[]; choices: T[]; answer: number; right: T; wrong: T }
export interface PaulineSeg { id: string; kind: "pauline"; chapter: T; seconds: number; script: T; video?: string }
export type Seg = SceneSeg | QuizSeg | PaulineSeg;
export interface Track { file: string; dur: number; cues: number[] }
export interface PodLine { who: string; en: string; fr: string }
export interface Film {
  id: string; title: T; kicker: T; voices: Record<Lang, string>; segments: Seg[];
  podcast: { title: T; show: string; episode: number; speakers: Record<string, { name: string; role: T; voice: string }>; lines: PodLine[] };
  audio: { segments: Record<string, Record<Lang, Track>>; quiz: Record<"right" | "wrong", Record<Lang, Track>>; podcast: Track };
}

export const PEAK_END: Film = { ...(peakScript as unknown as Omit<Film, "audio">), audio: peakAudio as Film["audio"] };

export const segDur = (f: Film, s: Seg, lang: Lang) => (s.kind === "pauline" ? s.seconds : f.audio.segments[s.id][lang].dur);

/* l'index de la phrase en cours à l'instant t */
export const lineAt = (cues: number[], t: number) => { let k = 0; for (let i = 0; i < cues.length; i++) if (t >= cues[i] - 0.05) k = i; return k; };

export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
