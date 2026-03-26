import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import react from 'eslint-plugin-react';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{
		ignores: ['dist', 'node_modules', 'public', '.next', 'out', '.ai-logs'],
	},

	js.configs.recommended,
	...tseslint.configs.recommended,
	eslintPluginPrettierRecommended,

	{
		files: ['**/*.{js,jsx,ts,tsx}'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: {
				...globals.browser,
				...globals.node,
			},
			parserOptions: {
				ecmaFeatures: { jsx: true },
			},
		},
		plugins: {
			'@next/next': nextPlugin,
			react,
			'unused-imports': unusedImports,
		},
		rules: {
			'no-unused-vars': 'off',
			'@typescript-eslint/no-unused-vars': [
				'warn',
				{ varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' },
			],
			'unused-imports/no-unused-imports': 'error',

			// Next.js правила
			'@next/next/no-html-link-for-pages': 'off',
			'@next/next/no-img-element': 'warn',
			'@next/next/no-sync-scripts': 'error',
			'@next/next/no-head-element': 'warn',

			// React правила
			'react/jsx-no-target-blank': 'error',
			'react/prop-types': 'off',
			'react/react-in-jsx-scope': 'off',

			// TypeScript правила
			'@typescript-eslint/no-empty-object-type': [
				'off',
				{
					allowSingleExtends: true,
				},
			],
		},
		settings: {
			react: { version: 'detect' },
		},
	},
);
