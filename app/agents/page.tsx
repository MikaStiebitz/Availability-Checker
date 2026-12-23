import type { Metadata } from "next";
import McpSection from "@/components/McpSection";
import SkillSection from "@/components/SkillSection";

export const metadata: Metadata = { title: "For agents · Namevet" };

export default function Agents() {
  return (
    <main className="page">
      <h1>Let your agent do the naming.</h1>
      <p className="lede">
        The MCP server gives it the checks and a naming method. The skill teaches the same method to agents that read files.
      </p>
      <McpSection />
      <SkillSection />
    </main>
  );
}
