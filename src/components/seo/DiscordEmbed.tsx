import { componentEmbedJson, type EmbedOptions } from "@/lib/discord";
import { SITE } from "@/lib/site";

interface DiscordEmbedProps extends Omit<EmbedOptions, "url" | "image"> {
  path: string;
}

export function DiscordEmbed({ path, ...rest }: DiscordEmbedProps) {
  const base = path === "/" ? "" : path;
  const json = componentEmbedJson({
    ...rest,
    url: `${SITE.url}${path === "/" ? "/" : path}`,
    image: `${SITE.url}${base}/opengraph-image`,
  });
  if (!json) return null;
  return <script id="discord:component-embed" type="application/json" dangerouslySetInnerHTML={{ __html: json }} />;
}
