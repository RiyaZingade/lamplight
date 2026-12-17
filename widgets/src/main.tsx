/* Entry for the static site. Exposes window.LamplightWidgets:
 *
 *   const w = LamplightWidgets.mount(element, "NowPlaying", props);
 *   w.update(newProps);   // re-render with new props
 *   w.unmount();
 *
 * Widgets: "NowPlaying" and "ActivityTerrain" (Kokonut UI, restyled for Lamplight).
 * React comes from the page (window.React / window.ReactDOM), not from this bundle.
 */
import "./index.css";
import type { ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";
import ActivityTerrain from "@/components/kokonutui/activity-terrain";
import NowPlaying from "@/components/kokonutui/now-playing";

// biome-ignore lint/suspicious/noExplicitAny: props differ per widget
const WIDGETS: Record<string, ComponentType<any>> = { NowPlaying, ActivityTerrain };
const roots = new WeakMap<Element, Root>();

function mount(el: Element, name: string, props: Record<string, unknown> = {}) {
  const Widget = WIDGETS[name];
  if (!Widget) throw new Error(`LamplightWidgets: no widget called "${name}"`);
  let root = roots.get(el);
  if (!root) {
    root = createRoot(el);
    roots.set(el, root);
  }
  const r = root;
  r.render(<Widget {...props} />);
  return {
    update: (next: Record<string, unknown>) => r.render(<Widget {...next} />),
    unmount: () => {
      r.unmount();
      roots.delete(el);
    },
  };
}

declare global {
  interface Window {
    LamplightWidgets: { mount: typeof mount; names: string[] };
  }
}
window.LamplightWidgets = { mount, names: Object.keys(WIDGETS) };
window.dispatchEvent(new Event("lamplight-widgets-ready"));
