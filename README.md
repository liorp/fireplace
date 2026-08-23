# 🔥 FIREPLACE

**[fireplace.liorp.dev](https://fireplace.liorp.dev/)** — enter your net worth, see every country
where you could [retire early](https://en.wikipedia.org/wiki/FIRE_movement) today.

Pick a withdrawal rate and a lifestyle, and the map colours every country by whether your
portfolio already covers the cost of living there. Everything runs in your browser; your net
worth never leaves the page. The URL carries your inputs, so a link is a shareable scenario.

## How the numbers work

Numbeo publishes a *Cost of Living Plus Rent Index* per country, relative to New York City = 100.
A lifestyle is therefore just "what this would cost per month in NYC":

| Lifestyle | NYC/month | Roughly |
| --- | --- | --- |
| Lean | $3,000 | frugal, shared or small place |
| Normal | $4,600 | Numbeo's single person + a 1BR outside the centre |
| Fat | $7,000 | 1BR in the centre, plenty of slack |

`yearly cost = nycMonthly x index / 100 x 12`, and your FIRE number is that divided by your
withdrawal rate (4% by default, per the [Trinity study](https://en.wikipedia.org/wiki/Trinity_study)).

It ignores taxes, healthcare, visas, currency risk and the fact that you are not the median
resident. It is a map for narrowing down a shortlist, not a financial plan.

## Development

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # calculation + dataset checks
npm run build
```

## Refreshing the data

`src/assets/col-2026.json` is scraped from Numbeo's
[cost of living rankings by country](https://www.numbeo.com/cost-of-living/rankings_by_country.jsp).
When a new year drops, re-scrape it into the same shape (`country`, `code`, `colRent`, …), and
re-check the NYC baselines in `LIFESTYLES` (`src/fire.ts`) against Numbeo's New York page.

## Stack

SolidJS + Vite, Tailwind 4, and [shadcn-solid](https://shadcn-solid.com/) components
vendored into `src/components/ui/` — copy-paste, so they are ours to edit. Analytics are
Google Analytics gated behind a [Klaro](https://klaro.org/) consent banner; nothing fires
before consent.

## Credits

Map: [svgMap](https://github.com/StephanWagner/svgMap) by Stephan Wagner.
Components: [shadcn-solid](https://github.com/hngngn/shadcn-solid), the SolidJS port of
[shadcn/ui](https://ui.shadcn.com/).
Data: [Numbeo](https://www.numbeo.com/).
Favicon: Twemoji `1f525.svg`, © 2020 Twitter Inc. and contributors,
[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/).

MIT licensed.
