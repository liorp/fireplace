import { createEffect, createMemo, createSignal } from "solid-js";
import CountryTable from "./CountryTable";
import WorldMap from "./WorldMap";
import { LIFESTYLES, isLifestyle, rank, usd, type LifestyleKey } from "./fire";

// ponytail: the URL is the state store — shareable, bookmarkable, zero deps.
const params = new URLSearchParams(location.search);
const num = (key: string, fallback: number) => {
  const v = Number(params.get(key));
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

const field = "text-sm font-medium text-slate-600 dark:text-slate-300";
const legend = [
  ["bg-yes", "You can retire here"],
  ["bg-close", "Within reach (60%+)"],
  ["bg-nope", "Not yet"],
  ["bg-slate-300", "No data"],
] as const;

export default function App() {
  const [netWorth, setNetWorth] = createSignal(num("nw", 250_000));
  const [swr, setSwr] = createSignal(Math.min(8, Math.max(2, num("swr", 4))));
  const initial = params.get("style") ?? "";
  const [lifestyle, setLifestyle] = createSignal<LifestyleKey>(
    isLifestyle(initial) ? initial : "normal",
  );

  const results = createMemo(() =>
    rank(netWorth(), swr() / 100, LIFESTYLES[lifestyle()].nycMonthly),
  );
  const reachable = createMemo(() => results().filter((r) => r.ratio >= 1));

  createEffect(() => {
    const q = new URLSearchParams({
      nw: String(netWorth()),
      swr: String(swr()),
      style: lifestyle(),
    });
    history.replaceState(null, "", `?${q}`);
  });

  const [copied, setCopied] = createSignal(false);
  const share = async () => {
    await navigator.clipboard.writeText(location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div class="min-h-dvh flex flex-col items-center gap-6 px-4 py-6 bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header class="text-center">
        <h1 class="text-4xl sm:text-5xl font-black tracking-tight transition-transform hover:-rotate-6">
          🔥 FIREPLACE 🔥
        </h1>
        <p class="mt-2 text-slate-600 dark:text-slate-400">
          Where in the world could you retire today? Cost-of-living data from 2026.
        </p>
      </header>

      <section class="w-full max-w-3xl grid gap-5 sm:grid-cols-3 rounded-xl p-4 bg-slate-100 dark:bg-slate-800">
        <label class="flex flex-col gap-1">
          <span class={field}>Net worth (USD)</span>
          <input
            type="number"
            inputmode="numeric"
            min="0"
            step="10000"
            class="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 tabular-nums focus:outline-2 focus:outline-ember"
            value={netWorth()}
            onInput={(e) => setNetWorth(Math.max(0, e.currentTarget.valueAsNumber || 0))}
          />
        </label>

        <label class="flex flex-col gap-1">
          <span class={field}>Withdrawal rate: {swr().toFixed(1)}%</span>
          <input
            type="range"
            min="2"
            max="8"
            step="0.1"
            class="w-full mt-2 accent-ember"
            value={swr()}
            onInput={(e) => setSwr(e.currentTarget.valueAsNumber)}
          />
          <span class="text-xs text-slate-500 dark:text-slate-400">
            4% is the Trinity study default
          </span>
        </label>

        <div class="flex flex-col gap-1">
          <span class={field}>Lifestyle</span>
          <div class="flex rounded-lg overflow-hidden border border-slate-300 dark:border-slate-600">
            {(Object.keys(LIFESTYLES) as LifestyleKey[]).map((key) => (
              <button
                type="button"
                aria-pressed={lifestyle() === key}
                class="flex-1 px-3 py-2 text-sm font-semibold transition-colors cursor-pointer"
                classList={{
                  "bg-ember text-white": lifestyle() === key,
                  "bg-white dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700":
                    lifestyle() !== key,
                }}
                onClick={() => setLifestyle(key)}
              >
                {LIFESTYLES[key].label}
              </button>
            ))}
          </div>
          <span class="text-xs text-slate-500 dark:text-slate-400">
            {usd(LIFESTYLES[lifestyle()].nycMonthly)}/mo in New York terms
          </span>
        </div>
      </section>

      <section class="text-center">
        <p class="text-xl">
          You can retire in{" "}
          <span class="font-black text-ember">{reachable().length}</span> of{" "}
          {results().length} countries.
        </p>
        <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {reachable().length
            ? `Cheapest: ${reachable()[0].country} at ${usd(reachable()[0].yearlyCost)}/year.`
            : `Closest: ${results()[0].country} — you need ${usd(results()[0].target)}.`}
        </p>
        <button
          class="mt-3 rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-1.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          onClick={share}
        >
          {copied() ? "Copied ✓" : "Copy shareable link"}
        </button>
      </section>

      <div class="w-full max-w-4xl">
        <WorldMap results={results()} />
        <div class="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          {legend.map(([color, label]) => (
            <span class="flex items-center gap-1.5">
              <span class={`inline-block size-2.5 rounded-full ${color}`} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <CountryTable results={results()} />

      <footer class="max-w-2xl pb-4 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>
          Based on the{" "}
          <a class="underline" href="https://en.wikipedia.org/wiki/Trinity_study" rel="noopener">
            Trinity study
          </a>{" "}
          and{" "}
          <a class="underline" href="https://www.numbeo.com/cost-of-living/" rel="noopener">
            Numbeo
          </a>{" "}
          2026 cost-of-living indices. Ignores taxes, healthcare, visas and currency
          risk. Everything is computed in your browser — nothing is sent anywhere.
        </p>
        <p class="mt-2">
          &copy;{" "}
          <a class="underline" href="https://liorp.dev/">
            Lior Pollak
          </a>{" "}
          &bullet;{" "}
          <a class="underline" href="https://github.com/liorp/fireplace">
            source on GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
