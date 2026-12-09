// Word-for-word script for the final presentation.
// The text lives in presentation-script.md (easy to edit); this file only parses it.

import raw from "./presentation-script.md?raw";

export interface ScriptLine {
  en: string;
  zh: string;
}
export interface SlideScript {
  title: string;
  time: string; // suggested speaking time
  lines: ScriptLine[];
}

export function parseScript(text: string): SlideScript[] {
  const slides: SlideScript[] = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (t.startsWith("## ")) {
      const [title, time = ""] = t.slice(3).split("|").map((x) => x.trim());
      slides.push({ title, time, lines: [] });
    } else if (t.startsWith("- ") && slides.length) {
      slides[slides.length - 1].lines.push({ en: t.slice(2).trim(), zh: "" });
    } else if (t.startsWith(">") && slides.length) {
      const ls = slides[slides.length - 1].lines;
      if (ls.length) ls[ls.length - 1].zh = t.slice(1).trim();
    }
  }
  return slides;
}

export const SCRIPT: SlideScript[] = parseScript(raw);
