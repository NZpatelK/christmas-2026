import type { MusicId } from "@/lib/cards";

/**
 * The songbook. Every tune is played live by the synth in lib/audio.ts, so
 * there are no audio files to download. The lullaby is an original melody;
 * the carols are traditional public-domain melodies in simple arrangements.
 *
 * Times are in eighth notes. `bar` = eighth notes per bar (8 for 4/4, 6 for 3/4).
 * Each melody entry is [midi note or null for a rest, length in eighths].
 */

type Note = [number | null, number];
export type Track = {
  label: string;
  blurb: string;
  icon: string;
  bpm: number;
  bar: number;
  chords: number[][];
  melody: Note[];
  /** octave shift for the melody bell */
  lift: number;
  /** soft arpeggio of the chord on each eighth */
  arp?: boolean;
  /** sleigh bells on the beat */
  sleigh?: boolean;
  /** a round bass note on the downbeats */
  bass?: boolean;
  vol: number;
};

const C = [60, 64, 67, 72];
const F = [60, 65, 69, 72];
const G = [59, 62, 67, 71];
const G7 = [59, 62, 65, 67];
const Am = [57, 60, 64, 69];
const D = [62, 66, 69, 74];
const D7 = [60, 62, 66, 69];
const E = [59, 64, 68, 71];
const A7 = [61, 64, 67, 69];

const bars = (...b: Note[][]) => b.flat();

/* ── original music-box lullaby (D major) ── */
const LULLABY_MELODY: (number | null)[][] = [
  [78, null, 76, 74, null, 76, 78, null],
  [78, null, 81, null, 78, 76, null, null],
  [74, null, 76, 78, null, 74, 71, null],
  [73, null, 76, null, 81, null, null, null],
  [78, null, 76, 74, null, 76, 78, 81],
  [81, null, 78, null, 76, 73, null, null],
  [74, 76, 78, null, 79, 78, 76, null],
  [76, null, 74, null, null, null, null, null],
];

/* ── Jingle Bells (chorus), G major ── */
const JB1: Note[] = [[71, 2], [71, 2], [71, 4]];
const JB3: Note[] = [[71, 2], [74, 2], [67, 3], [69, 1]];
const JB5: Note[] = [[72, 2], [72, 2], [72, 3], [72, 1]];
const JB6: Note[] = [[72, 2], [71, 2], [71, 2], [71, 1], [71, 1]];

/* ── Silent Night, C major, 3/4 ── */
const SN1: Note[] = [[67, 3], [69, 1], [67, 2]];
const SN_A: Note[] = [[69, 4], [69, 2]];
const SN_B: Note[] = [[72, 3], [71, 1], [69, 2]];

/* ── Deck the Halls, C major ── */
const DH1: Note[] = [[67, 3], [65, 1], [64, 2], [62, 2]];
const DH2: Note[] = [[60, 2], [62, 2], [64, 2], [60, 2]];
const DH3: Note[] = [[62, 1], [64, 1], [65, 1], [62, 1], [64, 3], [62, 1]];
const DH4: Note[] = [[60, 2], [59, 2], [60, 4]];

export const TRACKS: Record<Exclude<MusicId, "none">, Track> = {
  lullaby: {
    label: "Music box lullaby",
    blurb: "Soft, twinkly and calm",
    icon: "🎐",
    bpm: 76,
    bar: 8,
    lift: 0,
    arp: true,
    vol: 0.12,
    chords: [
      [62, 66, 69, 74],
      [59, 62, 66, 71],
      [55, 59, 62, 67],
      [57, 61, 64, 69],
      [62, 66, 69, 74],
      [54, 57, 61, 66],
      [55, 59, 62, 67],
      [57, 62, 64, 69],
    ],
    melody: LULLABY_MELODY.flat().map((n): Note => [n, 1]),
  },
  jingle: {
    label: "Jingle Bells",
    blurb: "Bright, with sleigh bells",
    icon: "🔔",
    bpm: 132,
    bar: 8,
    lift: 12,
    sleigh: true,
    bass: true,
    vol: 0.1,
    chords: [G, G, G, G, C, G, A7, D, G, G, G, G, C, G, D7, G],
    melody: bars(JB1, JB1, JB3, [[71, 8]], JB5, JB6, [[71, 2], [69, 2], [69, 2], [71, 2]], [[69, 4], [74, 4]], JB1, JB1, JB3, [[71, 8]], JB5, JB6, [[74, 2], [74, 2], [72, 2], [69, 2]], [[67, 8]]),
  },
  silent: {
    label: "Silent Night",
    blurb: "Slow and peaceful",
    icon: "🕯️",
    bpm: 84,
    bar: 6,
    lift: 12,
    arp: true,
    vol: 0.12,
    chords: [C, C, C, C, G7, G7, C, C, F, F, C, C, F, F, C, C, G7, G7, C, C, C, G7, C, C],
    melody: bars(
      SN1, [[64, 6]], SN1, [[64, 6]],
      [[74, 4], [74, 2]], [[71, 6]], [[72, 4], [72, 2]], [[67, 6]],
      SN_A, SN_B, SN1, [[64, 6]],
      SN_A, SN_B, SN1, [[64, 6]],
      [[74, 4], [74, 2]], [[77, 3], [74, 1], [71, 2]], [[72, 6]], [[76, 6]],
      [[72, 2], [67, 2], [64, 2]], [[67, 3], [65, 1], [62, 2]], [[60, 6]], [[null, 6]],
    ),
  },
  deck: {
    label: "Deck the Halls",
    blurb: "Merry and bouncy",
    icon: "🎄",
    bpm: 116,
    bar: 8,
    lift: 12,
    bass: true,
    vol: 0.1,
    chords: [C, C, G7, C, C, C, G7, C, G, C, C, G, C, C, G7, C],
    melody: bars(
      DH1, DH2, DH3, DH4, DH1, DH2, DH3, DH4,
      [[62, 3], [64, 1], [65, 2], [62, 2]], [[64, 3], [65, 1], [67, 2], [62, 2]], [[64, 1], [65, 1], [67, 2], [69, 1], [71, 1], [72, 2]], [[71, 2], [69, 2], [67, 4]],
      DH1, DH2, DH3, DH4,
    ),
  },
  wish: {
    label: "We Wish You a Merry Christmas",
    blurb: "Cheerful and singalong",
    icon: "🥂",
    bpm: 150,
    bar: 6,
    lift: 12,
    bass: true,
    sleigh: true,
    vol: 0.1,
    chords: [C, F, D7, G, E, Am, G, C],
    melody: bars(
      [[72, 2], [72, 1], [74, 1], [72, 1], [71, 1]],
      [[69, 2], [69, 2], [69, 2]],
      [[74, 2], [74, 1], [76, 1], [74, 1], [72, 1]],
      [[71, 2], [67, 2], [67, 2]],
      [[76, 2], [76, 1], [77, 1], [76, 1], [74, 1]],
      [[72, 2], [69, 2], [67, 1], [67, 1]],
      [[69, 2], [74, 2], [71, 2]],
      [[72, 4], [67, 2]],
    ),
  },
};

export const MUSIC_INFO: Record<MusicId, { label: string; blurb: string; icon: string }> = {
  ...TRACKS,
  none: { label: "No music", blurb: "Just sound effects", icon: "🔇" },
};
