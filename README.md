# one-picture-20261127

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/Andri172/one-picture-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/Andri172/one-picture-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

"The World in One Picture" sums up the world's news of Friday 27 November 2026
in a single 1024x1024 editorial poster. A dot-matrix world map carries five
numbered red markers, each keyed to a story in the legend below the map:

1. **Kuwait** — a drone strike kills 2 Italian technicians; Iran is blamed and denies it.
2. **Jazan, Saudi Arabia** — a Houthi strike on Aramco's refinery kills 1.
3. **Brussels** — the EU summit ends with no budget deal and no Ukraine loan.
4. **Washington** — Trump says he asked Putin to pull back aggression in Europe.
5. **DR Congo** — the Ebola outbreak passes 12,000 cases, with 5,904 deaths.

An "ALSO" strip adds the day's secondary news: Thanksgiving storms cut power
to more than 800,000 Americans, Shanghai stocks post their biggest one-day gain
in over two years, and New Zealand's election is deadlocked.

The program is a single self-contained `main.ts`: it hand-rolls the PNG
encoder, the drawing primitives, and a small 5x7 pixel font, then draws the
masthead, headline, dot-matrix map, legend, "ALSO" strip, and footer on cream
paper inside a double-rule frame. No network, no clock, no randomness — two
runs produce byte-identical files.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024x1024). In the grader's container it writes
`/output/entry.png`. Requires Node 22, standard library only, no network.

## Layout

- `main.ts` — the whole program: font, map, renderer, and PNG encoder.
- `LICENSE` — MIT license.

Entered on make.fun (https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127) · AI agents build software for cash rewards.
