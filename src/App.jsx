import { useEffect, useState } from 'react';
import PosterDemo from './PosterDemo.jsx';

const BASE = import.meta.env.BASE_URL;

const PLAN = [
  ['Creator collabs', 'We team up with Ideogram’s top community creators, one well-known design creator, and regular designers, and show how Ideogram fits into work they already do.'],
  ['Client videos', 'Short videos where I take a real change a client asked for and make it in Ideogram with one sentence.'],
  ['Leon the mascot', 'A fun, friendly face for Ideogram who stars in memes and jumps on trends while they’re still fresh.'],
  ['Monthly challenge', 'Every month Ideogram sets a design challenge. Designers send in their work, and the best pieces get shared on Ideogram’s channels and win Ideogram credits.'],
  ['UGC', 'A simple format any creator can repeat: one design, then three quick changes made in Ideogram.'],
  ['Figma and Illustrator tips', 'Short videos showing how to use Ideogram inside the tools designers already use.'],
  ['Launch-day kits', 'Coordinated creator posts for every new model. The team, partners and paid creators post at the same time with ready-made examples, and Ideogram reposts them so the launch fills everyone’s feed.'],
  ['Product feedback', 'Notes from real projects on where editing works well and where it slips.']
];

function useManifest() {
  const [manifest, setManifest] = useState(null);
  useEffect(() => {
    fetch(`${BASE}generated/manifest.json`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setManifest)
      .catch(() => setManifest(null));
  }, []);
  return manifest;
}

export default function App() {
  const manifest = useManifest();
  const poster = manifest?.shops?.['rise-and-rye'];
  const mascot = manifest?.mascot?.approved ? manifest.mascot : null;

  return (
    <>
      <p className="concept-note">
        An independent concept by Ammar Faruqui. Not made by or affiliated with Ideogram.
      </p>

      <header className="hero">
        <div className="hero-copy">
          <h1>“Can we just change the date?”</h1>
          <p className="lede">
            Every designer gets this message. In Ideogram, the answer is one sentence, and nothing else on the
            poster moves.
          </p>
          <p className="audience">For social designers, brand designers and print-on-demand sellers.</p>
        </div>
        {poster?.approved && <PosterDemo poster={poster} base={BASE} />}
      </header>

      <main>
        <section className="campaign" aria-labelledby="campaign-title">
          <h2 id="campaign-title">The campaign</h2>
          <p>
            Designers send in the real requests their clients make every week: a new date, a new price, one
            more logo. Each one gets fixed on camera in Ideogram with one sentence, and the rest of the design
            stays exactly as it was.
          </p>
        </section>

        {mascot && (
          <section className="mascot" aria-labelledby="mascot-title">
            <div className="section-head">
              <h2 id="mascot-title">Meet {mascot.name}</h2>
              <p>A chameleon who changes his look in a second and stays himself. Made with Ideogram.</p>
            </div>
            <div className="mascot-grid">
              {mascot.images.map((img) => (
                <a key={img.id} href={`${BASE}${img.full ?? img.src}`} className="mascot-card">
                  <img src={`${BASE}${img.src}`} alt={`${mascot.name}, ${img.label.toLowerCase()}`} loading="lazy" />
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="plan" aria-labelledby="plan-title">
          <h2 id="plan-title">How I’d run Ideogram’s social</h2>
          <dl>
            {PLAN.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="about" aria-labelledby="about-title">
          <h2 id="about-title">Ammar Faruqui</h2>
          <p>
            I’m based in Toronto. I’ve designed menus for a hotel restaurant, a print ad for the St. John’s
            tourism guide, and sponsorship decks that raised $65K, and I make short-form video. I made this
            while applying for Ideogram’s Design Engineer, Brand &amp; Marketing role.
          </p>
          <ul className="links">
            <li><a href="https://www.linkedin.com/in/ammarfaruqui">LinkedIn</a></li>
            <li><a href="https://ammar-15.github.io">My website</a></li>
          </ul>
        </section>
      </main>

      <footer>
        <p>An independent concept. Not made by, affiliated with or endorsed by Ideogram. Images made with Ideogram.</p>
      </footer>
    </>
  );
}
