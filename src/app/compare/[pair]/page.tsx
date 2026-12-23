import { notFound } from "next/navigation";
import { getBench } from "@/data/bench-source";
import { guides, guideMetadata } from "@/data/guides";
import { GuidePage } from "@/components/bench/GuidePage";

type Props = { params: Promise<{ pair: string }> };

async function comparison({ params }: Props) {
  const { pair } = await params;
  const bench = await getBench();
  const guide = guides(bench.entries).find(g => g.path === `/compare/${pair}`);
  if (!guide) notFound();
  return { guide, bench };
}

export async function generateMetadata(props: Props) {
  return guideMetadata((await comparison(props)).guide);
}

export default async function Page(props: Props) {
  return <GuidePage {...await comparison(props)} />;
}
