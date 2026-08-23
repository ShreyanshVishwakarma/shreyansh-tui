import open from "open";

export function openUrl(url: string): void {
  void open(url).catch(() => {
    // Silently ignore — browser may be unavailable in headless environments.
  });
}
