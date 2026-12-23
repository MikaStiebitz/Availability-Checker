import Checker from "@/components/Checker";

export default function Home() {
  return (
    <main className="page">
      <section className="hero">
        <h1>
          Is your name <em>actually free?</em>
        </h1>
        <p className="lede">Check one name or a whole list.</p>
      </section>
      <Checker />
    </main>
  );
}
