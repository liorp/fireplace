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

export default function App() {
  const [netWorth, setNetWorth] = createSignal(num("nw", 250_000));
  const [swr, setSwr] = createSignal(Math.min(10, Math.max(1, num("swr", 4))));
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
    <div class="min-h-dvh flex flex-col items-center px-4 py-6 gap-6">
      <header class="text-center">
        <h1 class="text-4xl sm:text-5xl font-black tracking-tight transition-transform hover:-rotate-6">
          🔥 FIREPLACE 🔥
        </h1>
        <p class="opacity-70 mt-2">
          Where in the world could you retire today? Cost-of-living data from 2026.
        </p>
      </header>

      <section class="w-full max-w-3xl grid gap-4 sm:grid-cols-3 bg-base-200 rounded-box p-4">
        <label class="form-control sm:col-span-1">
          <span class="label-text text-sm font-medium">Net worth (USD)</span>
          <input
            type="number"
            inputmode="numeric"
            min="0"
            step="10000"
            class="input input-bordered w-full mt-1"
            value={netWorth()}
            onInput={(e) => setNetWorth(Math.max(0, e.currentTarget.valueAsNumber || 0))}
          />
        </label>

        <label class="form-control sm:col-span-1">
          <span class="label-text text-sm font-medium">
            Withdrawal rate: {swr().toFixed(1)}%
          </span>
          <input
            type="range"
            min="2"
            max="8"
            step="0.1"
            class="range range-primary range-sm mt-3"
            value={swr()}
            onInput={(e) => setSwr(e.currentTarget.valueAsNumber)}
          />
          <span class="text-xs opacity-60 mt-1">
            4% is the Trinity study default
          </span>
        </label>

        <div class="form-control sm:col-span-1">
          <span class="label-text text-sm font-medium">Lifestyle</span>
          <div class="join w-full mt-1">
            {(Object.keys(LIFESTYLES) as LifestyleKey[]).map((key) => (
              <button
                type="button"
                class="btn join-item flex-1"
                classList={{ "btn-primary": lifestyle() === key }}
                onClick={() => setLifestyle(key)}
              >
                {LIFESTYLES[key].label}
              </button>
            ))}
          </div>
          <span class="text-xs opacity-60 mt-1">
            {usd(LIFESTYLES[lifestyle()].nycMonthly)}/mo in New York terms
          </span>
        </div>
      </section>

      <section class="text-center">
        <p class="text-xl">
          You can retire in{" "}
          <span class="font-black text-primary">{reachable().length}</span> of{" "}
          {results().length} countries.
        </p>
        <p class="opacity-70 text-sm mt-1">
          {reachable().length
            ? `Cheapest: ${reachable()[0].country} at ${usd(reachable()[0].yearlyCost)}/year.`
            : `Closest: ${results()[0].country} — you need ${usd(results()[0].target)}.`}
        </p>
        <button class="btn btn-sm btn-outline mt-3" onClick={share}>
          {copied() ? "Copied ✓" : "Copy shareable link"}
        </button>
      </section>

      <div class="w-full max-w-4xl">
        <WorldMap results={results()} />
        <div class="flex flex-wrap justify-center gap-4 text-xs opacity-70 -mt-2">
          <span><span class="inline-block size-2 rounded-full mr-1 bg-[#16a34a]" />You can retire here</span>
          <span><span class="inline-block size-2 rounded-full mr-1 bg-[#f59e0b]" />Within reach (60%+)</span>
          <span><span class="inline-block size-2 rounded-full mr-1 bg-[#64748b]" />Not yet</span>
          <span><span class="inline-block size-2 rounded-full mr-1 bg-[#cbd5e1]" />No data</span>
        </div>
      </div>

      <div class="w-full max-w-3xl">
        <CountryTable results={results()} />
      </div>

      <footer class="text-center text-sm opacity-60 max-w-2xl pb-4">
        <p>
          Based on the{" "}
          <a
            class="link"
            href="https://en.wikipedia.org/wiki/Trinity_study"
            rel="noopener"
          >
            Trinity study
          </a>{" "}
          and{" "}
          <a class="link" href="https://www.numbeo.com/cost-of-living/" rel="noopener">
            Numbeo
          </a>{" "}
          2026 cost-of-living indices. Ignores taxes, healthcare, visas and
          currency risk. Everything is computed in your browser — nothing is
          sent anywhere.
        </p>
        <p class="mt-2">
          &copy;{" "}
          <a class="link" href="https://liorp.dev/">
            Lior Pollak
          </a>{" "}
          &bullet;{" "}
          <a class="link" href="https://github.com/liorp/fireplace">
            source on GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
