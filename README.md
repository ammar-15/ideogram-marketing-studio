# Open for Business

**Change the price, not the design.**

An independent campaign concept and AI asset pipeline built on the Ideogram API. I made it as part of my application for Ideogram's Design Engineer, Brand & Marketing role, to show the work end to end: the campaign idea, the site, the assets, and the automation that produces them.

**Live site:** https://ammar-15.github.io/ideogram-marketing-studio/

> Not made by, affiliated with or endorsed by Ideogram. Shop names are fictional.

## The idea

Independent shops change their menus, prices and specials every week, and most of them don't have a designer. AI made the first design easy. The second, third and tenth changes are the hard part, because a fresh generation can break the lettering, layout or colours that were already right.

Ideogram 4.5 is a precise-edit model: it changes what you ask for and leaves everything else alone. That's exactly the job a café menu board has. So the campaign takes three fictional shops (a café, a bakery and a barbershop) and puts each one's signage through a season of real changes:

| Shop | Piece | Edits |
| --- | --- | --- |
| Little Kettle Coffee | Wall menu board | price change, new seasonal special, holiday bake |
| Rise & Rye Bakery | Window poster | new dates, sold-out sticker, holiday headline |
| Sharp Corner Barbers | Gold-leaf price list | back-to-school price, new hours, price increase |

Every edit is one sentence that ends with "Change nothing else."

## What's in the repo

```
campaign/
  brief.json              the whole campaign: shops, prompts, edits, formats
  social-pack.md          launch-week plan and posts for X, LinkedIn, Instagram, Discord
  demo-video-script.md    75-second demo video, shot by shot
studio/
  ideogram.mjs            small client for the Ideogram v2 API
  run.mjs                 brief -> base design -> chained precise edits -> social formats -> manifest
src/                      React campaign site (Vite), with a live interactive menu board
public/generated/         images and manifest.json written by the pipeline
.github/workflows/
  generate.yml            runs the pipeline on GitHub with the API key secret
  deploy.yml              builds the site and publishes it to GitHub Pages
```

## How the pipeline works

1. **Brief.** `campaign/brief.json` holds every prompt and edit. Words that must appear in an image are in quotes, so the copy can be reviewed before anything is generated.
2. **Quote.** `npm run studio:quote` sends dry-run requests so Ideogram prices the job without generating or billing anything.
3. **Generate.** One text-to-image call per shop (`POST /v2/image/generate/ideogram-4-5`) with a fixed seed.
4. **Edit.** Each edit goes to `POST /v2/image/precise-edit/ideogram-4-5` with the previous result as its source, so the chain builds on itself.
5. **Reframe.** The final design is reshaped into story and feed sizes.
6. **Publish.** Images are downloaded right away (Ideogram's image links expire) and listed in `public/generated/manifest.json`, which the site reads.

A run with the default brief makes 18 images (3 shops × [1 base + 3 edits + 2 formats]).

## Run it

### On GitHub (no laptop needed)

1. Add your key under **Settings → Secrets and variables → Actions** as `IDEOGRAM_API_KEY`.
2. Set **Settings → Pages → Source** to **GitHub Actions**.
3. Go to **Actions → Generate campaign assets → Run workflow**. Tick "Only price the job" first if you want a quote.

The workflow commits the images, and the deploy workflow republishes the site.

### Locally

```bash
npm install
cp .env.example .env          # add your IDEOGRAM_API_KEY
npm run studio:quote          # price it first
npm run studio                # generate everything
npm run studio -- --only little-kettle --skip-formats
npm run dev                   # view the site
```

Options: `--only <shop-id>`, `--quality low|medium|high`, `--skip-formats`, `--dry-run`.

## Making your own campaign

Edit `campaign/brief.json`. Add a shop, change the prompts, or rewrite the edit chain. The pipeline and site both read from it, so nothing else needs to change.

---

Built by [Ammar Faruqui](https://www.linkedin.com/in/ammarfaruqui) in Toronto.
