import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Portal from "../panel";
import { matchesPortal } from "../portal-path";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PortalPage({ params }: { params: Promise<{ portal: string }> }) {
  if (!matchesPortal((await params).portal)) notFound();
  return <Portal />;
}
