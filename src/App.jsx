import { useEffect, useState } from 'react';
import brief from '../campaign/brief.json';
import { posts } from './social.js';
import MenuBoard from './MenuBoard.jsx';

const BASE = import.meta.env.BASE_URL;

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
  const hasImages = manifest && Object.keys(manifest.shops || {}).length > 0;

  return (
    <>
      <p className="concept-note">
        An independent campaign concept by Ammar Faruqui. Not made by or affiliated with Ideogram.
      </p>

      <header className="hero">
        <div className="hero-copy">
          <p className="campaign-name">{brief.campaign.name}</p>
          <h1>{brief.campaign.line}</h1>
          <p className="lede">
            Independent shops change their menus, prices and specials every week. Most of them don’t
            have a designer. Ideogram 4.5 edits only what you ask for, so one good design can last a
            whole season.
          </p>
          <p className="try-it">Try it on this board. Each button is one edit, and nothing else on the board moves.</p>
        </div>
        <MenuBoard />
      </header>

      <main>
        <section className="chains" aria-labelledby="chains-title">
          <div className="section-head">
            <h2 id="chains-title">One design, a season of edits</h2>
            <p>
              Three fictional shops. Each one starts with a single design, then gets the kind of changes
              real shops make every week. Every step below is an edit on the step before it, not a new image.
            </p>
          </div>

          {brief.shops.map((shop) => (
            <EditChain key={shop.id} shop={shop} generated={manifest?.shops?.[shop.id]} />
          ))}

          {!hasImages && (
            <p className="empty-note">
              The image slots fill in when the studio pipeline runs. Run <code>npm run studio</code> with an
              Ideogram API key, or start the <em>Generate campaign assets</em> action on GitHub.
            </p>
          )}
        </section>

        <section className="studio" aria-labelledby="studio-title">
          <div className="section-head">
            <h2 id="studio-title">How the studio works</h2>
            <p>
              The whole campaign comes from one brief file. A small Node script turns it into finished
              assets through the Ideogram API, and a GitHub Action can run it without a laptop.
            </p>
          </div>
          <ol className="steps">
            <li>
              <h3>Write the brief</h3>
              <p>
                Shops, prompts and edits live in <code>campaign/brief.json</code>. Every word that has to
                appear in an image is in quotes, so the copy is reviewed before anything is generated.
              </p>
            </li>
            <li>
              <h3>Price it first</h3>
              <p>
                <code>npm run studio:quote</code> sends a dry run, so Ideogram prices the job without
                generating or billing anything.
              </p>
            </li>
            <li>
              <h3>Generate the first design</h3>
              <p>One text-to-image call per shop, with a fixed seed so the result can be reproduced.</p>
            </li>
            <li>
              <h3>Chain precise edits</h3>
              <p>
                Each edit goes to the precise-edit endpoint with the previous result as its source. Each
                instruction names one change and ends with “Change nothing else.”
              </p>
            </li>
            <li>
              <h3>Reframe for each channel</h3>
              <p>The final design is reshaped into story and feed sizes with the text kept as it is.</p>
            </li>
            <li>
              <h3>Publish</h3>
              <p>
                Images are downloaded right away (Ideogram links expire), listed in a manifest, and this
                page reads the manifest. Push to main and GitHub Pages redeploys.
              </p>
            </li>
          </ol>
        </section>

        <section className="social" aria-labelledby="social-title">
          <div className="section-head">
            <h2 id="social-title">Ready to post</h2>
            <p>
              Proposed launch posts for Ideogram’s own channels, written for shop owners rather than AI
              people. The full pack and posting plan are in <code>campaign/social-pack.md</code>.
            </p>
          </div>
          <div className="posts">
            {posts.map((post) => (
              <article key={post.channel} className={`post post-${post.channel.toLowerCase()}`}>
                <h3>{post.channel}</h3>
                {post.text.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
                <p className="post-visual">Visual: {post.visual}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about" aria-labelledby="about-title">
          <h2 id="about-title">Why I made this</h2>
          <p>
            I’m Ammar, a developer in Toronto who also makes design and marketing work for small
            businesses: hotel promos, restaurant menus and websites for specialty cafés. I built this as
            part of my application for Ideogram’s Design Engineer, Brand &amp; Marketing role, to show the
            kind of work I’d ship: a campaign idea, the assets, and the automation that produces them.
          </p>
          <p>
            The code, prompts and copy are all in the repository.
          </p>
          <ul className="links">
            <li><a href="https://github.com/ammar-15/ideogram-marketing-studio">See the code on GitHub</a></li>
            <li><a href="https://www.linkedin.com/in/ammarfaruqui">Find me on LinkedIn</a></li>
            <li><a href="https://ammar-15.github.io">Visit my website</a></li>
          </ul>
        </section>
      </main>

      <footer>
        <p>
          Open for Business is an independent concept by Ammar Faruqui. It isn’t made by, affiliated with
          or endorsed by Ideogram. Shop names are fictional.
          {manifest?.generatedAt && (
            <> Images generated with {manifest.model} on {new Date(manifest.generatedAt).toLocaleDateString('en-CA')}.</>
          )}
        </p>
      </footer>
    </>
  );
}

function EditChain({ shop, generated }) {
  const steps = generated?.steps ?? [
    { label: 'First design', instruction: null },
    ...shop.edits.map((e) => ({ label: e.label, instruction: e.instruction }))
  ];
  const portrait = shop.base.size === '1440x2880';

  return (
    <article className="chain">
      <header className="chain-head">
        <h3>{shop.name}</h3>
        <p>
          {shop.kind}, {shop.piece.toLowerCase()}
        </p>
      </header>
      <ol className={`chain-steps${portrait ? ' is-portrait' : ''}`}>
        {steps.map((step, i) => (
          <li key={i} className="chain-step">
            <figure>
              {step.src ? (
                <a href={`${BASE}${step.src}`} className="shot">
                  <img src={`${BASE}${step.src}`} alt={`${shop.name}, ${step.label.toLowerCase()}`} loading="lazy" />
                </a>
              ) : (
                <div className="shot shot-empty" aria-hidden="true">
                  <span>{shop.piece}</span>
                </div>
              )}
              <figcaption>
                <span className="step-label">{step.label}</span>
                {i === 0 ? (
                  <span className="step-instruction">Generated from the brief.</span>
                ) : (
                  <q className="step-instruction">{step.instruction}</q>
                )}
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
      {generated?.formats?.length > 0 && (
        <div className="formats">
          <p>Reframed for social</p>
          <div className="format-row">
            {generated.formats.map((f) => (
              <a key={f.id} href={`${BASE}${f.src}`} className={`format format-${f.id}`}>
                <img src={`${BASE}${f.src}`} alt={`${shop.name}, ${f.label.toLowerCase()} version`} loading="lazy" />
                <span>{f.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
