import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // Data-fetching useEffects commonly set loading state synchronously — this is safe
      "react-hooks/set-state-in-effect": "warn",
      // Inner components used only for table headers etc. are acceptable
      "react-hooks/static-components": "warn",
    },
  },
]);

export default eslintConfig;
