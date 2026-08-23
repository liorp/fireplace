import { For, createMemo, createSignal } from "solid-js";
import { colorFor, usd, type Result } from "./fire";

export default function CountryTable(props: { results: Result[] }) {
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() => {
    const q = query().trim().toLowerCase();
    return q ? props.results.filter((r) => r.country.toLowerCase().includes(q)) : props.results;
  });

  return (
    <details class="w-full max-w-3xl rounded-xl bg-slate-100 dark:bg-slate-800">
      <summary class="cursor-pointer select-none px-4 py-3 font-semibold">
        All {props.results.length} countries, cheapest first
      </summary>
      <div class="px-4 pb-4">
        <input
          type="search"
          class="mb-3 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-2 focus:outline-ember"
          placeholder="Filter countries…"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-slate-500 dark:text-slate-400">
              <tr class="border-b border-slate-300 dark:border-slate-600">
                <th class="py-2 text-left font-medium">Country</th>
                <th class="py-2 text-right font-medium">Cost / year</th>
                <th class="py-2 text-right font-medium">FIRE number</th>
                <th class="py-2 text-right font-medium">You</th>
              </tr>
            </thead>
            <tbody>
              <For each={shown()}>
                {(r) => (
                  <tr class="border-b border-slate-200 last:border-0 dark:border-slate-700">
                    <td class="py-1.5">
                      <span
                        class="mr-2 inline-block size-2 rounded-full align-middle"
                        style={{ "background-color": colorFor(r.ratio) }}
                      />
                      {r.country}
                    </td>
                    <td class="py-1.5 text-right tabular-nums">{usd(r.yearlyCost)}</td>
                    <td class="py-1.5 text-right tabular-nums">{usd(r.target)}</td>
                    <td class="py-1.5 text-right tabular-nums">
                      {r.ratio >= 1 ? "✅" : `${Math.round(r.ratio * 100)}%`}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
