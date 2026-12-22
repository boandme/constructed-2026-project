import type { Metadata } from "next";
import { Learn } from "@/components/Learn";

export const metadata: Metadata = { title: "Learn · PosiTrue" };
export default function LearnPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">What does a positive test really mean?</h1>
      <p className="mt-2 max-w-3xl text-muted">Predict, count, explain, then try it somewhere new.</p>
      <div className="mt-6"><Learn /></div>
    </div>
  );
}
