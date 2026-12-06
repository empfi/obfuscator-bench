// Discord renders a page's `discord:component-embed` script (a Components v2 container) instead of the
// plain Open Graph card. The Open Graph tags stay as the fallback when the payload is missing or invalid.
// Spec: https://docs.discord.com/developers/link-previews/component-embeds

const MAX_PAYLOAD_BYTES = 3000;
const DEFAULT_ACCENT = 0xcdcdcd;

export interface EmbedButton {
  label: string;
  url: string;
}

export interface EmbedOptions {
  title: string;
  description: string;
  url: string;
  image: string;
  imageAlt?: string;
  buttons?: EmbedButton[];
  accent?: string;
}

const isHttpUrl = (u: unknown): u is string => typeof u === "string" && /^https?:\/\//i.test(u) && u.length <= 2048;
const mdText = (s: string) => s.replace(/[\r\n]+/g, " ").replace(/[[\]]/g, "").trim();
const linkText = (s: string) =>
  mdText(s)
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s*\|\s*/g, " - ")
    .replace(/[*_`~>\\]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const serialize = (payload: unknown) => JSON.stringify(payload).replace(/</g, "\u003c").replace(/>/g, "\u003e").replace(/&/g, "\u0026");
const byteLength = (s: string) => new TextEncoder().encode(s).length;

export function componentEmbedJson(opts: EmbedOptions): string | null {
  const title = linkText(opts.title);
  if (!title || !isHttpUrl(opts.url)) return null;
  const accent = /^#[0-9a-f]{6}$/i.test(opts.accent ?? "") ? parseInt(opts.accent!.slice(1), 16) : DEFAULT_ACCENT;

  const make = (desc: string) => {
    const components: unknown[] = [{ type: 10, content: `## [${title}](${opts.url})${desc ? `\n${desc}` : ""}` }];
    if (isHttpUrl(opts.image)) {
      const item: { media: { url: string }; description?: string } = { media: { url: opts.image } };
      if (opts.imageAlt) item.description = mdText(opts.imageAlt).slice(0, 200);
      components.push({ type: 12, items: [item] });
    }
    const row = (opts.buttons ?? [])
      .filter((b) => b.label && isHttpUrl(b.url))
      .slice(0, 5)
      .map((b) => ({ type: 2, style: 5, label: mdText(b.label).slice(0, 80), url: b.url }));
    if (row.length) components.push({ type: 1, components: row });
    return { component: { type: 17, accent_color: accent, components } };
  };

  let desc = opts.description.replace(/\s+/g, " ").trim();
  let json = serialize(make(desc));
  while (byteLength(json) > MAX_PAYLOAD_BYTES && desc.length > 0) {
    desc = desc.length > 60 ? `${desc.slice(0, desc.length - 40).trimEnd()}...` : "";
    json = serialize(make(desc));
  }
  return byteLength(json) <= MAX_PAYLOAD_BYTES ? json : null;
}
