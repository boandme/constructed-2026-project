import type { Metadata } from "next";
import ClassTally from "./ClassTally";
export const metadata: Metadata = { title: "Class results · PosiTrue" };
export default function Page() { return <ClassTally />; }
