import type { Metadata } from "next";
import { Sandbox } from "@/components/Sandbox";

export const metadata: Metadata = { title: "Sandbox · PosiTrue" };
export default function SandboxPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Sandbox</h1>
      <p className="mt-2 max-w-3xl text-muted">Move the sliders and watch 1,000 people regroup. Try a rare condition with a very good test.</p>
      <div className="mt-6"><Sandbox /></div>
    </div>
  );
}
