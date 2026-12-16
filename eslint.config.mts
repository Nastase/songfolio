import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';
import { globalIgnores, defineConfig } from 'eslint/config';

// The plugin never depends on the website, so the site cannot change main.js. Every block that
// sets no-restricted-imports repeats this pattern, as a later block replaces the rule's options.
const noSiteImports = {
	group: ['**/site/**', 'site/**'],
	message: 'The plugin must not import from site/; the site imports from src/, never the reverse.',
};

export default defineConfig(
	globalIgnores([
		'node_modules',
		'dist',
		'coverage',
		'dev-vault',
		'docs',
		'scripts',
		'esbuild.config.mjs',
		'version-bump.mjs',
		'versions.json',
		'main.js',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
		// The website lints and type-checks itself (`npm run build --prefix site`).
		'site',
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: ['eslint.config.mts', 'manifest.json'],
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json'],
			},
		},
	},
	...obsidianmd.configs.recommended,
	{
		files: ['src/**/*.ts'],
		rules: {
			'no-restricted-imports': ['error', { patterns: [noSiteImports] }],
		},
	},
	{
		// The parser, model, ChordPro reader and layout are pure TypeScript so Vitest can test them without Obsidian.
		files: ['src/parser/**/*.ts', 'src/model/**/*.ts', 'src/chordpro/**/*.ts', 'src/render/**/layout.ts', 'src/settings/values.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [noSiteImports],
					paths: [
						{
							name: 'obsidian',
							message:
								'The parser, model, ChordPro code, layout and setting values must not depend on Obsidian.',
						},
					],
				},
			],
		},
	},
	{
		// Command logic is pure too; only the command wiring, note writing and dialogs use Obsidian.
		files: ['src/commands/**/*.ts'],
		ignores: [
			'src/commands/**/index.ts',
			'src/commands/**/*Modal.ts',
			'src/commands/note.ts',
			'src/commands/propertyTypes.ts',
		],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [noSiteImports],
					paths: [
						{
							name: 'obsidian',
							message:
								'Command logic must not depend on Obsidian; keep Obsidian calls in index.ts, note.ts or a *Modal.ts.',
						},
					],
				},
			],
		},
	},
	{
		// Tests run in Node under Vitest, never inside Obsidian.
		files: ['test/**/*.ts', 'vitest.config.ts'],
		languageOptions: { globals: { ...globals.node } },
		rules: {
			'obsidianmd/no-nodejs-modules': 'off',
		},
	},
);
