import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // GSAP's `contextSafe(fn)` wraps event handlers that read refs only when
    // invoked (never during render). The React Compiler rule can't see that
    // and reports every such handler as a render-time ref read.
    rules: { "react-hooks/refs": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The promo video toolkit (scripts + large recordings) isn't part of the site.
    "promo/**",
  ]),
]);

export default eslintConfig;
