# Demo video: 75 seconds

**Goal:** show the campaign idea and the workflow behind it in one short screen recording.
**Format:** 16:9 for YouTube and LinkedIn, with a 9:16 cut of shots 1–4 for Shorts and Reels.
**Tools:** screen recording plus DaVinci Resolve or CapCut. Voiceover in your own voice.

| # | Time | On screen | Voiceover |
| --- | --- | --- | --- |
| 1 | 0:00–0:06 | The Little Kettle board, full screen. The oat latte price changes in place. | "This café changed its menu three times this month. It never redesigned it." |
| 2 | 0:06–0:18 | The other two edits land one after another: the new special, then the French board. Each change gets a yellow highlight. | "One price. One new special. A French version for the window. Each edit is one sentence, and nothing else on the board moves." |
| 3 | 0:18–0:28 | Split screen: a regular re-generation next to the 4.5 edit chain. | "That's the problem with most AI images. Change one thing and the whole picture redraws. Ideogram 4.5 changes only what you ask for." |
| 4 | 0:28–0:40 | Quick cuts of the Rise & Rye and Sharp Corner chains. | "It works for a bakery poster, a barbershop window, anything a small shop keeps changing." |
| 5 | 0:40–0:55 | Screen recording: `brief.json`, then the terminal running `npm run studio` with the ✓ lines appearing. | "Here's how I built the campaign. One brief file holds the shops, the prompts and the edits. A small script sends it to the Ideogram API, chains the edits, and reframes the result for each channel." |
| 6 | 0:55–1:05 | The GitHub Action running, then the live site updating. | "It also runs as a GitHub Action, so updating the campaign is one click and the site redeploys itself." |
| 7 | 1:05–1:15 | Back to the board. Your name and the repo link. | "Open for Business. Change the price, not the design. I'm Ammar, and I'd love to make this kind of work at Ideogram." |

## Shot notes

- Record the board at 1920×1080 with the browser zoomed so the board fills the frame.
- Use the real generated images for shots 2–4 once the pipeline has run. Use the HTML board on the site as a fallback.
- Keep music low and the cuts on the beat of each edit. Captions on, because most people watch muted.
- Shot 3 needs one honest comparison: generate the same board twice with the same prompt and one word changed, to show the drift.
