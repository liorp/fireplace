declare module "svgmap" {
  // ponytail: only the options this app actually passes.
  export default class SvgMap {
    constructor(options: {
      targetElementID: string;
      colorNoData?: string;
      hideFlag?: boolean;
      showZoomReset?: boolean;
      minZoom?: number;
      maxZoom?: number;
      data: {
        data: Record<string, { name: string; format?: string; thresholdMax?: number }>;
        applyData: string;
        values: Record<string, Record<string, string | number>>;
      };
    });
    container: HTMLElement;
    tooltip: HTMLElement;
  }
}
declare module "svgmap/style.min";
