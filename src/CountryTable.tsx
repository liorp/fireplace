import { createMemo, createSignal, For } from "solid-js";
import { colorFor, usd, type Result } from "./fire";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TextField, TextFieldInput } from "@/components/ui/text-field";
import { buttonVariants } from "@/components/ui/button";

export default function CountryTable(props: { results: Result[] }) {
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() => {
    const q = query().trim().toLowerCase();
    return q ? props.results.filter((r) => r.country.toLowerCase().includes(q)) : props.results;
  });

  return (
    <Collapsible class="w-full max-w-3xl">
      <CollapsibleTrigger
        class={buttonVariants({ variant: "outline", class: "w-full" })}
      >
        All {props.results.length} countries, cheapest first
      </CollapsibleTrigger>
      <CollapsibleContent class="pt-3">
        <TextField value={query()} onChange={setQuery}>
          <TextFieldInput type="search" placeholder="Filter countries…" />
        </TextField>
        <div class="mt-3 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Country</TableHead>
                <TableHead class="text-right">Cost / year</TableHead>
                <TableHead class="text-right">FIRE number</TableHead>
                <TableHead class="text-right">You</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <For each={shown()}>
                {(r) => (
                  <TableRow>
                    <TableCell>
                      <span
                        class="mr-2 inline-block size-2 rounded-full align-middle"
                        style={{ "background-color": colorFor(r.ratio) }}
                      />
                      {r.country}
                    </TableCell>
                    <TableCell class="text-right tabular-nums">{usd(r.yearlyCost)}</TableCell>
                    <TableCell class="text-right tabular-nums">{usd(r.target)}</TableCell>
                    <TableCell class="text-right tabular-nums">
                      {r.ratio >= 1 ? "✅" : `${Math.round(r.ratio * 100)}%`}
                    </TableCell>
                  </TableRow>
                )}
              </For>
            </TableBody>
          </Table>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
