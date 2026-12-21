import path from "node:path";

import router from "@tanstack/eslint-plugin-router";
import { baseConfig, neverthrow } from "code-config/oxlint";
import jestDom from "eslint-plugin-jest-dom";
import solid from "eslint-plugin-solid/configs/v2-strict";
import testingLibrary from "eslint-plugin-testing-library";
import { defineConfig } from "oxlint";
import { tailwindcss } from "oxlint-tailwindcss/config";

import type { DummyRuleMap, OxlintConfig } from "oxlint";

const tailwindRecommended = tailwindcss({ recommended: true });

const config: OxlintConfig = defineConfig({
	extends: [baseConfig, neverthrow],
	env: { node: true, browser: false },
	ignorePatterns: [
		"dist/**",
		"reports/**",
		".tanstack/**",
		"**/*.gen.*",
		"!**/__mocks__/*.gen.*",
	],
	settings: {
		...solid.settings,

		"jsx-a11y": {
			attributes: { for: ["for"] },
			components: { Link: "a" },
		},

		tailwindcss: {
			entryPoint: path.resolve(import.meta.dirname, "src/index.css"),
			attributePatterns: ["^classNames$", "^.+ClassName$", "^.+ClassNames$"],
			variablePatterns: ["^.+ClassName$", "^.+ClassNames$"],
		},

		vitest: { typecheck: true },
	},
	overrides: [
		{
			files: ["./src/**/*.{ts,tsx}"],
			plugins: ["import", "jsx-a11y"],
			jsPlugins: [
				"eslint-plugin-solid",
				"@tanstack/eslint-plugin-router",
				...tailwindRecommended.jsPlugins,
			],
			rules: {
				"eslint/no-console": "error",
				"eslint/no-restricted-imports": [
					"error",
					{
						paths: [
							{
								name: "tailwind-merge",
								message: "please import helpers from ~/src/style",
							},
							{
								name: "tailwind-variants",
								message: "please import helpers from ~/src/style",
							},
						],
					},
				],

				// https://tanstack.com/router/latest/docs/eslint/eslint-plugin-router#typescript-eslint
				"typescript/only-throw-error": [
					"error",
					{
						allow: [
							{
								from: "package",
								package: "@tanstack/router-core",
								name: "Redirect",
							},
						],
					},
				],

				"import/no-nodejs-modules": "error",
				"import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],

				...solid.rules,

				...router.configs["flat/recommended"].reduce<DummyRuleMap>(
					(acc, item) => Object.assign(acc, item.rules),
					{},
				),

				...tailwindRecommended.rules,
				"tailwindcss/enforce-logical": "error",
				"tailwindcss/prefer-scale-token": "error",
				"tailwindcss/prefer-theme-tokens": "error",
			},
		},

		{
			files: ["./src/**/*.test.{ts,tsx}"],
			plugins: ["vitest"],
			jsPlugins: ["eslint-plugin-jest-dom", "eslint-plugin-testing-library"],
			rules: {
				"eslint/no-console": "off",

				"vitest/no-disabled-tests": "error",
				"vitest/no-focused-tests": "error",
				"vitest/no-import-node-test": "error",

				...jestDom.configs["flat/recommended"].rules,
				...testingLibrary.configs["flat/dom"].rules,
			},
		},
	],
});

export default config;
