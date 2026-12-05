import type { TemplateId } from "@/lib/cards";

type Template = {
  label: string;
  blurb: string;
  /** envelope paper, its shadow side, a highlight, the liner and the address ink */
  envelope: { base: string; dark: string; light: string; liner: string; ink: string };
  /** gift box, its shadow side and the ribbon */
  box: { base: string; dark: string; ribbon: string; ribbonDark: string };
  /** the left inside page (back of the cover) */
  inside: { bg: string; ink: string; accent: string; quote: [string, string, string] };
  seal: string;
};

const GREEN_ENV = { base: "#123f33", dark: "#0b2c23", light: "#1a5443", liner: "#f3c96b", ink: "#f3d488" };
const RED_ENV = { base: "#9c1b35", dark: "#6e1023", light: "#b62a45", liner: "#f5f7ff", ink: "#ffe9c4" };
const CREAM_ENV = { base: "#efe4cc", dark: "#d8c8a6", light: "#f8f0dc", liner: "#b3344f", ink: "#7a2133" };
const RED_BOX = { base: "#b0213f", dark: "#741127", ribbon: "#f3c96b", ribbonDark: "#b8862e" };
const GREEN_BOX = { base: "#14513f", dark: "#0b3328", ribbon: "#f3c96b", ribbonDark: "#b8862e" };
const CREAM_BOX = { base: "#f3ead6", dark: "#d9c9a7", ribbon: "#b3344f", ribbonDark: "#7a1f33" };

export const TEMPLATES: Record<TemplateId, Template> = {
  elegant: {
    label: "Elegant",
    blurb: "Evergreen wreath & gold foil",
    envelope: GREEN_ENV,
    box: GREEN_BOX,
    inside: { bg: "#0d3b30", ink: "#efdcb0", accent: "#f3c96b", quote: ["May your days", "be merry", "& bright"] },
    seal: "#a3172f",
  },
  wonderland: {
    label: "Winter Wonderland",
    blurb: "A snowy village under the stars",
    envelope: { base: "#14245a", dark: "#0b1640", light: "#1e3274", liner: "#9fd3ff", ink: "#e6eeff" },
    box: { base: "#1a2c6b", dark: "#0e1a45", ribbon: "#e9edf7", ribbonDark: "#a9b3cc" },
    inside: { bg: "#0b1a46", ink: "#dfe8ff", accent: "#f3c96b", quote: ["All is calm,", "all is", "bright"] },
    seal: "#c79a3b",
  },
  tree: {
    label: "Tree & Baubles",
    blurb: "Shiny baubles & a knitted border",
    envelope: RED_ENV,
    box: RED_BOX,
    inside: { bg: "#8a1630", ink: "#ffe9c4", accent: "#f3c96b", quote: ["Deck the halls", "& light up", "the night"] },
    seal: "#d9a640",
  },
  minimal: {
    label: "Minimalist",
    blurb: "Quiet lines on cream paper",
    envelope: CREAM_ENV,
    box: CREAM_BOX,
    inside: { bg: "#f4ecd8", ink: "#134a3a", accent: "#b3344f", quote: ["Peace, joy", "& a little", "magic"] },
    seal: "#b3344f",
  },
  cute: {
    label: "Cute Friends",
    blurb: "A snowman & a penguin pal",
    envelope: { base: "#2f6f9f", dark: "#1f4f75", light: "#3f84b8", liner: "#ffffff", ink: "#ffffff" },
    box: { base: "#3a84bb", dark: "#245b85", ribbon: "#ff7a93", ribbonDark: "#c94a63" },
    inside: { bg: "#d8eefa", ink: "#1d4e74", accent: "#e0475f", quote: ["Snow much", "love for", "you"] },
    seal: "#e0475f",
  },
  santa: {
    label: "Santa Claus",
    blurb: "Ho ho ho from the big man",
    envelope: RED_ENV,
    box: RED_BOX,
    inside: { bg: "#a3172f", ink: "#fff6e6", accent: "#f3c96b", quote: ["You've been", "very, very", "good"] },
    seal: "#f3c96b",
  },
  reindeer: {
    label: "Reindeer",
    blurb: "A sweet reindeer in a scarf",
    envelope: CREAM_ENV,
    box: { base: "#8a5a36", dark: "#5e3b22", ribbon: "#b3344f", ribbonDark: "#7a1f33" },
    inside: { bg: "#efe1c6", ink: "#5e3b22", accent: "#b3344f", quote: ["Have a", "deer-lightful", "Christmas"] },
    seal: "#1f6b4f",
  },
  funny: {
    label: "Funny",
    blurb: "A gingerbread man's bad day",
    envelope: { base: "#b86b34", dark: "#8a4c22", light: "#cc8048", liner: "#ffffff", ink: "#fff6e6" },
    box: { base: "#c7773d", dark: "#8a4c22", ribbon: "#ffffff", ribbonDark: "#d8d8d8" },
    inside: { bg: "#fff3dd", ink: "#7a3f16", accent: "#b3344f", quote: ["Eat, drink", "& be merry", "(mostly eat)"] },
    seal: "#b3344f",
  },
  romantic: {
    label: "Romantic",
    blurb: "Two hearts under the mistletoe",
    envelope: { base: "#6e1736", dark: "#4d0f25", light: "#862046", liner: "#f3c96b", ink: "#ffd9e1" },
    box: { base: "#7a1a3c", dark: "#4d0f25", ribbon: "#f3c96b", ribbonDark: "#b8862e" },
    inside: { bg: "#5c1230", ink: "#ffe4ea", accent: "#f3c96b", quote: ["You're my", "favourite part", "of Christmas"] },
    seal: "#f3c96b",
  },
  family: {
    label: "Family",
    blurb: "Stockings hung by the fire",
    envelope: GREEN_ENV,
    box: GREEN_BOX,
    inside: { bg: "#0f3b2f", ink: "#f4e6c8", accent: "#f3c96b", quote: ["Home is", "wherever we're", "together"] },
    seal: "#a3172f",
  },
};
