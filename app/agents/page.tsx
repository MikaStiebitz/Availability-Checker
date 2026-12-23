import type { Metadata } from "next";
import McpSection from "@/components/McpSection";
import SkillSection from "@/components/SkillSection";

export const metadata: Metadata = { title: "Use with AI · Namevet" };

export default function Agents() {
  return (
    <main className="page">
      <section className="hero">
        <h1>
          Use it from your <em>AI agent</em>
        </h1>
      </section>
      <McpSection />
      <SkillSection />
    </main>
  );
}
