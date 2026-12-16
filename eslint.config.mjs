import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import react from "eslint-plugin-react-x";
import ts from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "test-results/**",
    "playwright-report/**",
  ]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx,mts}"],
    extends: [ts.configs.recommended],
    rules: { "@typescript-eslint/no-explicit-any": "error" },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [next.configs["core-web-vitals"], hooks.configs.flat.recommended],
    plugins: { "react-x": react },
    rules: {
      "react-x/no-missing-key": "error",
      "react-x/no-duplicate-key": "error",
      "react-x/no-array-index-key": "error",
      "react-x/no-nested-component-definitions": "error",
      "react-x/no-unstable-context-value": "error",
      // jsx-a11y 6.10 declares ESLint <= 9. Cover direct JSX hazards here and rendered semantics with axe.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXOpeningElement[name.name='img']:not(:has(JSXAttribute[name.name='alt']))",
          message: "Add alt text, or an empty alt for decorative images.",
        },
        {
          selector:
            "JSXOpeningElement[name.name=/^(div|span)$/]:has(JSXAttribute[name.name='onClick'])",
          message: "Use a native button for keyboard operability.",
        },
        {
          selector:
            "JSXOpeningElement[name.name='a']:not(:has(JSXAttribute[name.name='href']))",
          message: "Links need destinations.",
        },
        {
          selector: "JSXAttribute[name.name='accessKey']",
          message: "Avoid conflicts with accessibility shortcuts.",
        },
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: "Render text through React escaping.",
        },
      ],
    },
  },
);
