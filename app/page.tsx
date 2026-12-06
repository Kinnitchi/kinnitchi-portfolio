import { About, Capabilities, Cases, Contact, Experience, Hero, Proof } from "@/sections";

export default function HomePage() {
  return (
    <main id="conteudo">
      <Hero />
      <Proof />
      <About />
      <Capabilities />
      <Cases />
      <Experience />
      <Contact />
    </main>
  );
}
