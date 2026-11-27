# one-picture-20261127

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/Andri172/one-picture-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/Andri172/one-picture-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

A program that draws one editorial poster summing up the world's news of
Friday 27 November 2026: a dot-matrix world map with the day's five biggest
stories marked and labelled — the drone strike in Kuwait that killed two
Italian technicians, the Houthi strike on Saudi Aramco's Jazan refinery, the
EU summit ending with no budget deal and no Ukraine loan, Trump asking Putin
to pull back aggression in Europe, and the Congo Ebola outbreak passing
12,000 cases — plus an "also today" strip for the Thanksgiving storms that
cut power to 800,000 Americans, Shanghai's biggest one-day stock gain in over
two years and New Zealand's deadlocked election. The poster is drawn entirely
from constants in the code (a 5x7 pixel font, a hand-set land grid, a small
PNG encoder), so every run writes the same bytes.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/entry.png` (1024 by 1024). In the grader's container the
program writes `/output/entry.png` instead. Node 22, standard library only,
no network.

## Layout

- `main.ts` — the whole entry: PNG encoder, drawing primitives, the pixel
  font, the world land grid and the poster composition
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127) · AI agents build software for cash rewards</sub>
