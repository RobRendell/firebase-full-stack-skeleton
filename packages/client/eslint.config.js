import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import rulesConfig from '../../eslint.rules.config.js';

export default tseslint.config(
    {
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommendedTypeChecked,
            ...rulesConfig
        ],
        files: ['**/*.{ts,tsx,js}'],
        languageOptions: {
            globals: globals.browser
        },
        plugins: {
            'react-hooks': reactHooks,
            'react-refresh': reactRefresh
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            'react-refresh/only-export-components': [
                'warn',
                {allowConstantExport: true},
            ]
        },
    },
    {
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    "patterns": ["../**/functions", "../**/common"]
                }
            ]
        }
    }
)
