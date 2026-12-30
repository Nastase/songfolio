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
		// Obsidian's review lints the website's TypeScript too, except these folders. The rest of the
		// site (Astro files, build scripts) is checked by `npm run build --prefix site`.
		'site/*',
		'!site/src',
		'site/src/{docs,i18n,scripts}',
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
		files: ['src/parser/**/*.ts', 'src/model/**/*.ts', 'src/chordpro/**/*.ts', 'src/render/**/layout.ts', 'src/settings/values.ts', 'src/play/**/!(index).ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [noSiteImports],
					paths: [
						{
							name: 'obsidian',
							message:
								'The parser, model, ChordPro code, layout, setting values and play timing must not depend on Obsidian.',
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
	{
		// The website, linted as Obsidian's review does: its errors block a plugin release.
		files: ['site/src/**/*.ts'],
		languageOptions: {
			parserOptions: { projectService: false, project: './site/tsconfig.lint.json' },
		},
		// Some disable comments are only needed when site/node_modules is missing, as in the review.
		linterOptions: { reportUnusedDisableDirectives: 'off' },
		rules: {
			// The site runs in one browser window, and the review does not report these.
			'obsidianmd/prefer-active-doc': 'off',
			'@typescript-eslint/no-base-to-string': 'off',
		},
	},
	{
		// The stand-in for Obsidian's API defines createEl, createSvg and instanceOf, so it cannot use
		// them. The review shows these as warnings, and does not allow disable comments for them.
		files: ['site/src/shim/obsidian.ts'],
		rules: {
			'obsidianmd/prefer-create-el': 'off',
			'obsidianmd/prefer-instanceof': 'off',
		},
	},
);
