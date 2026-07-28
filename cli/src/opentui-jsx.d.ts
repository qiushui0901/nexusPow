import type { ReactNode, Ref } from "react";

type OpenTuiElementProps = {
  children?: ReactNode;
  ref?: Ref<unknown>;
  [prop: string]: unknown;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      box: OpenTuiElementProps;
      scrollbox: OpenTuiElementProps;
    }
  }
}