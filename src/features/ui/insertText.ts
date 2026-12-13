export type Selection = { start: number; end: number };

// Puts `insert` where the cursor is (replacing a selection); without a known
// cursor it goes at the end. Returns the new text and cursor position.
export function insertText(text: string, selection: Selection | undefined, insert: string): { text: string; cursor: number } {
  const start = Math.min(selection?.start ?? text.length, text.length);
  const end = Math.min(Math.max(selection?.end ?? start, start), text.length);
  return { text: text.slice(0, start) + insert + text.slice(end), cursor: start + insert.length };
}
