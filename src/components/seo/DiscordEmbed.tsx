import { componentEmbedJson, type EmbedOptions } from "@/lib/discord";
import { SITE } from "@/lib/site";

interface DiscordEmbedProps extends Omit<EmbedOptions, "url" | "image"> {
  path: string;
  imageTag?: string;
}

export function DiscordEmbed({ path, imageTag, ...rest }: DiscordEmbedProps) {
  const base = path === "/" ? "" : path;
  const query = imageTag ? `?v=${encodeURIComponent(imageTag)}` : "";
  const json = componentEmbedJson({
    ...rest,
    url: `${SITE.url}${path === "/" ? "/" : path}`,
    image: `${SITE.url}${base}/opengraph-image${query}`,
  });
  if (!json) return null;
  return <script id="discord:component-embed" type="application/json" dangerouslySetInnerHTML={{ __html: json }} />;
}
