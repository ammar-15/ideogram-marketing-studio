import { useEffect, useState } from 'react';
import PosterDemo from './PosterDemo.jsx';

const BASE = import.meta.env.BASE_URL;

const PLAN = [
  ['Creator collabs', 'Elite Creators from Ideogram’s community, one big-reach design creator, and everyday designers and print-on-demand sellers each take a real client change through Ideogram.'],
  ['“Final_v7” Reels', 'Designers send in real client revision requests, and I fix them on camera in one sentence each.'],
  ['Leon memes', 'A friendly chameleon mascot who jumps on design and AI trends within hours.'],
  ['Monthly brief', 'Ideogram posts a brief, designers submit their work, and the best get featured and printed as merch.'],
  ['UGC template', 'One design plus three one-line edits. Easy for any creator to copy.'],
  ['Plugin how-tos', 'Short tutorials inside Figma and Illustrator, where designers already work.'],
  ['Product feedback', 'Notes from real projects on where edits hold up and where they slip.']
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
          <h1>Change the copy, not the design.</h1>
          <p className="lede">
            Clients always want one more change. Ideogram’s precise edit changes the line they asked about
            and leaves the rest of your design alone.
          </p>
          <p className="audience">For social designers, brand designers and print-on-demand sellers.</p>
        </div>
        {poster?.approved && <PosterDemo poster={poster} base={BASE} />}
      </header>

      <main>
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
          <h2 id="plan-title">How I’d run it</h2>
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
