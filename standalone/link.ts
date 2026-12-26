import { createElement, type ComponentProps } from "react";

/** Stands in for next/link in the standalone copy, which has a single page. */
export default function Link(props: ComponentProps<"a">) {
  return createElement("a", props);
}
