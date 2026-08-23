import { For, createMemo, createSignal } from "solid-js";
import { colorFor, usd, type Result } from "./fire";

export default function CountryTable(props: { results: Result[] }) {
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() => {
    const q = query().trim().toLowerCase();
    return q ? props.results.filter((r) => r.country.toLowerCase().includes(q)) : props.results;
  });

  return (
    <details class="collapse collapse-arrow bg-base-200 w-full">
      <summary class="collapse-title font-semibold">
        All {props.results.length} countries, cheapest first
      </summary>
      <div class="collapse-content">
        <input
          type="search"
          class="input input-bordered w-full mb-3"
          placeholder="Filter countries…"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        <div class="overflow-x-auto">
          <table class="table table-sm table-pin-rows">
            <thead>
              <tr>
                <th>Country</th>
                <th class="text-right">Cost / year</th>
                <th class="text-right">FIRE number</th>
                <th class="text-right">You</th>
              </tr>
            </thead>
            <tbody>
              <For each={shown()}>
                {(r) => (
                  <tr>
                    <td>
                      <span
                        class="inline-block size-2 rounded-full mr-2 align-middle"
                        style={{ "background-color": colorFor(r.ratio) }}
                      />
                      {r.country}
                    </td>
                    <td class="text-right tabular-nums">{usd(r.yearlyCost)}</td>
                    <td class="text-right tabular-nums">{usd(r.target)}</td>
                    <td class="text-right tabular-nums">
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
