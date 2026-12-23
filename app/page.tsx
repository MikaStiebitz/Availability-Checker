import Workbench from "@/components/Workbench";

export default function Home() {
  return (
    <main className="page">
      <h1>Find a name nobody has taken.</h1>
      <p className="lede">Describe what you are building. A naming studio invents names, then checks domains and both app stores.</p>
      <Workbench />
    </main>
  );
}
