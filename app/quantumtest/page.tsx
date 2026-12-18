import Link from "next/link";
import Test from "./Test";
import "./quantum.css";

export const metadata = {
  title: "Vedoy QuantumTest – gratis Post-Quantum Test",
  description: "Sjekk om nettsiden din kan bruke hybrid postkvantebeskyttet nøkkelutveksling med TLS 1.3."
};

export default function QuantumTest() {
  return <main className="qt">
    <header><Link href="/">← Vedøy Studio</Link><a href="#om">Om testen ↓</a></header>
    <section>
      <svg viewBox="-210 -210 420 420" aria-hidden="true" fill="none" stroke="currentColor">
        {Array.from({length:36},(_,i)=><ellipse key={i} rx="196" ry="77" transform={`rotate(${i*5}) translate(0 ${Math.sin(i*Math.PI/18)*34})`} />)}
        <circle r="12" fill="currentColor"/>
      </svg>
      <div className="qt-copy">
        <small>VEDOY QUANTUMTEST</small>
        <h1>Er nettsiden din klar for <em>kvantealderen?</em></h1>
        <p>Prøv vår gratis Post-Quantum Test. Vi sjekker om nettsiden kan bruke hybrid nøkkelutveksling, som kombinerer klassisk kryptografi med postkvantekryptografi.</p>
        <Test/>
      </div>
    </section>
    <article id="om">
      <small>OM VEDOY QUANTUMTEST</small>
      <h2>Fremtidens sikkerhet begynner med valgene vi tar i dag.</h2>
      <p>Teknologien utvikler seg raskere enn noen gang. Det som regnes som sikkert i dag, kan bli en sårbarhet i morgen.</p>
      <p>Kvantedatamaskiner åpner dørene for fantastiske fremskritt innen forskning, medisin og teknologi. Samtidig utfordrer de deler av sikkerheten som dagens digitale samfunn er bygget på.</p>
      <p>Hos Vedoy Studio mener vi at alle skal ha muligheten til å være forberedt, uavhengig av bedriftens størrelse, økonomi eller tekniske kompetanse.</p>
      <p>Derfor utvikler vi <strong>Vedoy QuantumTest</strong>.</p>
      <p>En tjeneste som skal gjøre det enkelt å forstå hvor godt nettsiden eller applikasjonen din er rustet for fremtidens digitale trusler.</p>
      <p>Med vår Post-Quantum Test får du innsikt i dagens kryptografiske beskyttelse, hvilke forbedringer som bør prioriteres, og hvordan du kan forberede virksomheten på overgangen til postkvantekryptografi.</p>
      <p>Du trenger ingen teknisk bakgrunn. Vi gjør resultatene forståelige og gir deg konkrete anbefalinger.</p>
      <p>Vi ønsker å gjøre avansert sikkerhet tilgjengelig for alle. Fra den lokale familiebedriften til morgendagens internasjonale teknologiselskap.</p>
      <p>For fremtidens sikkerhet begynner med valgene vi tar i dag.</p>
      <p><strong>Vær nysgjerrig. Vær forberedt. Vær i forkant.</strong></p>
      <p><i>Vedoy QuantumTest – en del av Vedoy Studio.</i></p>
      <Link href="/?need=Prosjektprat&source=quantumtest#kontakt">Be om en gratis prosjektprat ↗</Link>
    </article>
  </main>;
}
