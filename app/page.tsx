import { connection } from "next/server";
import Workbench from "@/components/Workbench";
import { aiEnabled } from "@/lib/generate";

export default async function Home() {
  // Read the key per request, so the page never claims an AI the server does not have.
  await connection();
  const ai = aiEnabled();
  return (
    <main className="page">
      <section className="hero">
        <h1>
          Is your name <em>actually free?</em>
        </h1>
        <p className="lede">{ai ? "Let AI invent one, or check your own." : "Check one name or a whole list."}</p>
      </section>
      <Workbench ai={ai} />
    </main>
  );
}
