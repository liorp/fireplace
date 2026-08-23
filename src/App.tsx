import { createEffect, createMemo, createSignal, For, onMount } from "solid-js";
import CountryTable from "./CountryTable";
import WorldMap from "./WorldMap";
import { LIFESTYLES, isLifestyle, rank, usd, type LifestyleKey } from "./fire";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldLabel,
} from "@/components/ui/number-field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  SegmentedControlItemLabel,
  SegmentedControlItems,
  SegmentedControlLabel,
  SegmentedControlList,
} from "@/components/ui/segmented-control";
import {
  Slider,
  SliderFill,
  SliderLabel,
  SliderThumb,
  SliderTrack,
  SliderValueLabel,
} from "@/components/ui/slider";

// ponytail: the URL is the state store — shareable, bookmarkable, zero deps.
const params = new URLSearchParams(location.search);
const num = (key: string, fallback: number) => {
  const v = Number(params.get(key));
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

const LEGEND = [
  ["bg-yes", "You can retire here"],
  ["bg-close", "Within reach (60%+)"],
  ["bg-nope", "Not yet"],
  ["bg-nodata", "No data"],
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

  onMount(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.warn("adsbygoogle", err);
    }
  });

  const [copied, setCopied] = createSignal(false);
  const share = async () => {
    await navigator.clipboard.writeText(location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div class="flex min-h-dvh flex-col items-center gap-6 px-4 py-6">
      <header class="text-center">
        <h1 class="text-4xl font-black tracking-tight transition-transform hover:-rotate-6 sm:text-5xl">
          🔥 FIREPLACE 🔥
        </h1>
        <p class="text-muted-foreground mt-2">
          Where in the world could you retire today? Cost-of-living data from 2026.
        </p>
      </header>

      <Card class="w-full max-w-3xl">
        <CardContent class="grid gap-6 sm:grid-cols-3">
          <NumberField
            rawValue={netWorth()}
            onRawValueChange={(v) => setNetWorth(Number.isFinite(v) ? v : 0)}
            minValue={0}
            step={10000}
            format
          >
            <NumberFieldLabel>Net worth (USD)</NumberFieldLabel>
            <NumberFieldGroup>
              <NumberFieldInput class="tabular-nums" />
            </NumberFieldGroup>
          </NumberField>

          <Slider
            value={[swr()]}
            onChange={([v]) => setSwr(v)}
            minValue={2}
            maxValue={8}
            step={0.1}
            getValueLabel={({ values }) => `${values[0].toFixed(1)}%`}
          >
            <div class="flex w-full items-center justify-between">
              <SliderLabel>Withdrawal rate</SliderLabel>
              <SliderValueLabel class="tabular-nums" />
            </div>
            <SliderTrack>
              <SliderFill />
              <SliderThumb />
            </SliderTrack>
            <span class="text-muted-foreground w-full text-xs">
              4% is the Trinity study default
            </span>
          </Slider>

          <SegmentedControl
            value={lifestyle()}
            onChange={(v) => isLifestyle(v) && setLifestyle(v)}
          >
            <SegmentedControlLabel>Lifestyle</SegmentedControlLabel>
            <SegmentedControlList class="w-full">
              <SegmentedControlIndicator />
              <SegmentedControlItems class="w-full">
                <For each={Object.entries(LIFESTYLES)}>
                  {([key, { label }]) => (
                    <SegmentedControlItem value={key} class="flex-1">
                      <SegmentedControlItemInput />
                      <SegmentedControlItemLabel class="justify-center">
                        {label}
                      </SegmentedControlItemLabel>
                    </SegmentedControlItem>
                  )}
                </For>
              </SegmentedControlItems>
            </SegmentedControlList>
            <span class="text-muted-foreground text-xs">
              {usd(LIFESTYLES[lifestyle()].nycMonthly)}/mo in New York terms
            </span>
          </SegmentedControl>
        </CardContent>
      </Card>

      <section class="text-center">
        <p class="text-xl">
          You can retire in{" "}
          <span class="text-primary font-black">{reachable().length}</span> of{" "}
          {results().length} countries.
        </p>
        <p class="text-muted-foreground mt-1 text-sm">
          {reachable().length
            ? `Cheapest: ${reachable()[0].country} at ${usd(reachable()[0].yearlyCost)}/year.`
            : `Closest: ${results()[0].country} — you need ${usd(results()[0].target)}.`}
        </p>
        <Button variant="outline" size="sm" class="mt-3" onClick={share}>
          {copied() ? "Copied ✓" : "Copy shareable link"}
        </Button>
      </section>

      <div class="w-full max-w-4xl">
        <WorldMap results={results()} />
        <div class="text-muted-foreground flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs">
          <For each={LEGEND}>
            {([color, label]) => (
              <span class="flex items-center gap-1.5">
                <span class={`inline-block size-2.5 rounded-full ${color}`} />
                {label}
              </span>
            )}
          </For>
        </div>
      </div>

      <CountryTable results={results()} />

      <ins
        class="adsbygoogle block w-full max-w-3xl"
        data-ad-client="ca-pub-4529248472834919"
        data-ad-slot="7239472098"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />

      <footer class="text-muted-foreground max-w-2xl pb-4 text-center text-sm">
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
          risk. All calculations happen in your browser.
        </p>
        <p class="mt-2">
          &copy;{" "}
          <a class="underline" href="https://liorp.dev/">
            Lior Pollak
          </a>{" "}
          &bullet;{" "}
          <a class="underline" href="https://github.com/liorp/fireplace">
            source on GitHub
          </a>{" "}
          &bullet;{" "}
          <button
            type="button"
            class="cursor-pointer underline"
            onClick={() => window.klaro?.show(undefined, true)}
          >
            Analytics preferences
          </button>
        </p>
      </footer>
    </div>
  );
}
