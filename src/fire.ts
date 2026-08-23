import data from "./assets/col-2026.json" with { type: "json" };

export type Country = (typeof data)[number];

export const countries: Country[] = data;

/**
 * Numbeo indices are relative to New York City = 100, so a "lifestyle" is just
 * what that same lifestyle would cost per month in NYC.
 * Sources (Numbeo, 2026): single person ~$1,673/mo excluding rent;
 * 1BR outside the centre ~$2,908/mo, in the centre ~$4,358/mo.
 * ponytail: three presets instead of a budget builder — bump these numbers when
 * the Numbeo NYC page moves, that is the only calibration knob that matters.
 */
export const LIFESTYLES = {
  lean: { label: "Lean", nycMonthly: 3000 },
  normal: { label: "Normal", nycMonthly: 4600 },
  fat: { label: "Fat", nycMonthly: 7000 },
} as const;

export type LifestyleKey = keyof typeof LIFESTYLES;

export const isLifestyle = (v: string): v is LifestyleKey => v in LIFESTYLES;

/** Yearly cost of living in `country` for someone spending `nycMonthly` in NYC. */
export const costOfLiving = (country: Country, nycMonthly: number) =>
  Math.round((nycMonthly * country.colRent) / 100) * 12;

/** Portfolio needed to cover `yearlyCost` forever at withdrawal rate `swr` (0.04 = 4%). */
export const fireNumber = (yearlyCost: number, swr: number) =>
  Math.round(yearlyCost / swr);

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

export type Result = Country & {
  yearlyCost: number;
  target: number;
  /** Net worth as a fraction of the FIRE number. >= 1 means you can retire here. */
  ratio: number;
};

export const rank = (
  netWorth: number,
  swr: number,
  nycMonthly: number,
): Result[] =>
  countries
    .map((c) => {
      const yearlyCost = costOfLiving(c, nycMonthly);
      const target = fireNumber(yearlyCost, swr);
      return { ...c, yearlyCost, target, ratio: netWorth / target };
    })
    .sort((a, b) => a.yearlyCost - b.yearlyCost);

/** Green when you have enough, amber when you are close, slate when you are not. */
export const colorFor = (ratio: number) =>
  ratio >= 1 ? "#16a34a" : ratio >= 0.6 ? "#f59e0b" : "#64748b";
