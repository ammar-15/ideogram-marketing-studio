# Change the copy, not the design

An independent concept for Ideogram, aimed at designers. Clients always want one more change, and Ideogram's precise edit changes the line they asked about while leaving the rest of the design alone.

**Live site:** https://ammar-15.github.io/ideogram-marketing-studio/

Made by [Ammar Faruqui](https://www.linkedin.com/in/ammarfaruqui) in Toronto while applying for Ideogram's Design Engineer, Brand & Marketing role. Not made by, affiliated with or endorsed by Ideogram.

## What's here

- **The site:** a bakery poster taken through three one-sentence client edits, Leon the chameleon mascot, and a short plan for how I'd run Ideogram's social and creator programs.
- **`campaign/`:** the briefs, the mascot spec and the social pack.
- **`studio/`:** a small pipeline that turns the briefs into finished images through the Ideogram API, including the edit chains and social sizes. It runs as a GitHub Action, and new images only go on the site after someone has checked them.

## Run it

```bash
npm install
cp .env.example .env    # add IDEOGRAM_API_KEY
npm run studio:quote    # price it first
npm run studio          # poster edit chains
npm run mascot          # Leon
npm run dev
```
