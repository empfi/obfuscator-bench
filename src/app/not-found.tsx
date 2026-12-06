import { MarketingHero } from "@/components/marketing/MarketingKit";

export default function NotFound() {
  return (
    <MarketingHero
      art={"404"}
      title="Page not found"
      intro="That page does not exist. Try the ranking instead."
      actions={[{ href: "/#benchmarks", label: "Choose a benchmark" }]}
    />
  );
}
