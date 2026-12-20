import js from "@eslint/js";
import ts from "typescript-eslint";
export default [
  {
    ignores: [
      "out/**",
      ".next/**",
      "public/java/**",
      "test-results/**",
      "playwright-report/**",
      "next-env.d.ts",
    ],
  },
  { files: ["**/*.ts", "**/*.tsx"], rules: { ...js.configs.recommended.rules, "no-undef": "off" } },
  ...ts.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-control-regex": "off",
    },
  },
];
