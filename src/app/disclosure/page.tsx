import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { findLegal } from "@/data/legal";

const doc = findLegal("disclosure");

export const metadata: Metadata = {
  title: doc.title,
  description: doc.description,
  alternates: { canonical: "/disclosure" },
  openGraph: { url: "/disclosure", title: doc.title, description: doc.description },
};

export default function Page() {
  return <LegalPage doc={doc} />;
}
