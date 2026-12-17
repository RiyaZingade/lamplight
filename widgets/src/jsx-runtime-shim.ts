/* The page's React is the UMD build, which has no react/jsx-runtime. JSX (ours and
   the precompiled radix-ui code) goes through createElement on window.React instead. */
import * as React from "react";

type Props = Record<string, unknown> | null;
export const Fragment = React.Fragment;
export function jsx(type: React.ElementType, props: Props, key?: React.Key) {
  return React.createElement(type, key === undefined ? props : { ...props, key });
}
export const jsxs = jsx;
export const jsxDEV = jsx;
