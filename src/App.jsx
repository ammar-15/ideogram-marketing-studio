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
  const approved = (id) => manifest?.shops?.[id]?.approved;
  const hasImages = brief.shops.some((s) => approved(s.id));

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
            Independent shops change their menus every week, and most of them don’t have a designer. Ideogram
            4.5 edits just the part you ask for, so the rest of the design stays put.
          </p>
          <p className="try-it">Try it on this board. Each button is one edit.</p>
        </div>
        <MenuBoard />
      </header>

      <main>
        <section className="thinking" aria-labelledby="thinking-title">
          <h2 id="thinking-title">Where the idea came from</h2>
          <div className="thinking-cols">
            <div>
              <h3>The problem</h3>
              <p>
                A café owner can get a good menu board out of any image model now. The trouble starts the
                week after, when the oat latte goes up 50 cents. Regenerating redraws the whole board, and
                the lettering they liked is gone.
              </p>
            </div>
            <div>
              <h3>What 4.5 is good at</h3>
              <p>
                Ideogram 4.5 edits only the part you point at. Everything else stays pixel for pixel, so one
                design can take ten rounds of changes without drifting.
              </p>
            </div>
            <div>
              <h3>The campaign</h3>
              <p>
                Talk to the people who edit their signs most: cafés, bakeries, barbershops. Show one design
                getting through a normal month, and make the one-line edit the hook.
              </p>
            </div>
          </div>
        </section>

        {hasImages && (
          <section className="chains" aria-labelledby="chains-title">
            <div className="section-head">
              <h2 id="chains-title">A month of changes</h2>
              <p>
                Each image is an edit of the one before it, made with a single sentence. The shops are made up;
                the changes are the kind real ones make every week.
              </p>
            </div>
            {brief.shops.map((shop) =>
              approved(shop.id) ? (
                <EditChain key={shop.id} shop={shop} generated={manifest.shops[shop.id]} />
              ) : null
            )}
          </section>
        )}

        <section className="social" aria-labelledby="social-title">
          <div className="section-head">
            <h2 id="social-title">How I’d launch it</h2>
            <p>
              Posts for Ideogram’s own channels. They talk to shop owners, since they’re the ones with the
              problem.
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
          <p className="community">
            Launch week ends with a challenge on Discord: design a sign for any shop, real or made up, then post
            it with three one-line edits. The best ones get reshared on Saturday.
          </p>
        </section>

        <section className="about" aria-labelledby="about-title">
          <h2 id="about-title">Made by Ammar Faruqui</h2>
          <p>
            I’m based in Toronto, and most of my design work has been for small businesses. I’ve redone a hotel
            restaurant’s menus, made a print ad for the St. John’s tourism guide, put together the sponsorship
            decks that funded a student engineering team, and built websites for specialty cafés.
          </p>
          <p>
            Ideogram 4.5 reminded me of every menu I’ve had to redo because one price changed. So I made the
            campaign I’d want to run there: find the people who have that problem every week and show them the
            fix on their own sign. I made this for my application to the Design Engineer, Brand &amp; Marketing
            role.
          </p>
          <ul className="links">
            <li><a href="https://www.linkedin.com/in/ammarfaruqui">LinkedIn</a></li>
            <li><a href="https://ammar-15.github.io">My website</a></li>
          </ul>
        </section>
      </main>

      <footer>
        <p>
          Open for Business is an independent concept by Ammar Faruqui. It isn’t made by, affiliated with
          or endorsed by Ideogram. Shop names are fictional.
          {manifest?.generatedAt && (
            <> Images made with Ideogram 4.5.</>
          )}
        </p>
      </footer>
    </>
  );
}

function EditChain({ shop, generated }) {
  const steps = generated.steps;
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
              <a href={`${BASE}${step.full ?? step.src}`} className="shot">
                <img src={`${BASE}${step.src}`} alt={`${shop.name}, ${step.label.toLowerCase()}`} loading="lazy" />
              </a>
              <figcaption>
                <span className="step-label">{step.label}</span>
                <span className="step-instruction">
                  {i === 0 ? 'The starting design.' : step.instruction.replace(/\s*Change nothing else\.?$/, '')}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
      {generated?.formats?.length > 0 && (
        <div className="formats">
          <p>Resized for social</p>
          <div className="format-row">
            {generated.formats.map((f) => (
              <a key={f.id} href={`${BASE}${f.full ?? f.src}`} className={`format format-${f.id}`}>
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
