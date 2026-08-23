import { createEffect, onCleanup } from "solid-js";
import SvgMap from "svgmap";
import "svgmap/style.min";
import { colorFor, usd, type Result } from "./fire";

export default function WorldMap(props: { results: Result[] }) {
  let map: SvgMap | undefined;

  createEffect(() => {
    // svgMap has no update API, so redraw on every change.
    map?.container.remove();
    map?.tooltip.remove();
    map = new SvgMap({
      targetElementID: "svgMap",
      colorNoData: "#cbd5e1",
      hideFlag: true,
      data: {
        applyData: "yearlyCost",
        data: {
          yearlyCost: { name: "Cost of living per year" },
          target: { name: "🔥 FIRE number (what you need)" },
          verdict: { name: "Can you retire here?" },
        },
        values: Object.fromEntries(
          props.results.map((r) => [
            r.code,
            {
              yearlyCost: usd(r.yearlyCost),
              target: usd(r.target),
              verdict:
                r.ratio >= 1
                  ? `Yes — ${r.ratio.toFixed(1)}x what you need`
                  : `Not yet — ${Math.round(r.ratio * 100)}% of the way`,
              color: colorFor(r.ratio),
            },
          ]),
        ),
      },
    });
  });

  onCleanup(() => {
    map?.container.remove();
    map?.tooltip.remove();
  });

  return <div id="svgMap" class="w-full" />;
}
