declare global {
  interface Window {
    adsbygoogle: unknown[];
    klaro?: { show: (config?: unknown, modal?: boolean) => void };
  }
}
export {};
