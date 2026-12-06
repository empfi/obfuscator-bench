import type { ReactNode } from "react";

const TOKEN =
  /(--\[(=*)\[[\s\S]*?\]\2\]|--[^\n]*)|("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\[(=*)\[[\s\S]*?\]\4\])|(0[xX][\da-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?)|([A-Za-z_]\w*)|(\s+)|([\s\S])/gy;

const KEYWORDS = new Set([
  "and", "break", "continue", "do", "else", "elseif", "end", "false", "for", "function", "goto", "if", "in",
  "local", "nil", "not", "or", "repeat", "return", "then", "true", "until", "while",
]);
const GLOBALS = new Set([
  "game", "workspace", "script", "string", "table", "math", "bit32", "os", "coroutine", "debug", "utf8", "buffer", "task",
  "getfenv", "setfenv", "loadstring", "pcall", "xpcall", "pairs", "ipairs", "select", "type", "typeof", "tostring", "tonumber",
  "unpack", "rawget", "rawset", "rawequal", "setmetatable", "getmetatable", "next", "error", "assert", "print", "warn", "require",
  "Instance", "Vector3", "CFrame", "Color3", "Enum", "wait", "spawn", "delay",
]);

export interface Token {
  text: string;
  cls: string;
  start: number;
}

export function tokenize(code: string): Token[] {
  const out: Token[] = [];
  TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN.exec(code))) {
    const text = m[0];
    let cls = "p";
    if (m[1]) cls = "c";
    else if (m[3]) cls = "s";
    else if (m[5]) cls = "n";
    else if (m[6]) cls = KEYWORDS.has(text) ? "k" : GLOBALS.has(text) ? "g" : code[TOKEN.lastIndex] === "(" ? "f" : "i";
    else if (m[7]) cls = "w";
    out.push({ text, cls, start: m.index });
  }
  return out;
}

/** Lua source with syntax colouring. `mark` is a [start, end) range of the code to highlight. */
export function Lua({ code, mark }: { code: string; mark?: [number, number] }): ReactNode {
  const tokens = tokenize(code);
  const nodes: ReactNode[] = [];
  const [ms, me] = mark ?? [-1, -1];
  let markOpen: ReactNode[] | null = null;
  const push = (n: ReactNode, inside: boolean) => {
    if (inside) (markOpen ??= []).push(n);
    else {
      if (markOpen) {
        nodes.push(<mark key={`m${nodes.length}`}>{markOpen}</mark>);
        markOpen = null;
      }
      nodes.push(n);
    }
  };
  tokens.forEach((t, i) => {
    const end = t.start + t.text.length;
    const pieces: [string, boolean][] = [];
    if (ms < 0 || end <= ms || t.start >= me) pieces.push([t.text, false]);
    else {
      const a = Math.max(ms, t.start) - t.start;
      const b = Math.min(me, end) - t.start;
      if (a > 0) pieces.push([t.text.slice(0, a), false]);
      pieces.push([t.text.slice(a, b), true]);
      if (b < t.text.length) pieces.push([t.text.slice(b), false]);
    }
    pieces.forEach(([text, inside], j) => push(t.cls === "w" ? text : <span key={`${i}-${j}`} className={`lx-${t.cls}`}>{text}</span>, inside));
  });
  if (markOpen) nodes.push(<mark key="mend">{markOpen}</mark>);
  return nodes;
}
