import tseslint from 'typescript-eslint'

import rulesConfig from './eslint.rules.config.js';

export default tseslint.config(
    {
        ignores: ['**/dist/**', '**/node_modules/**']
    },
    {
        extends: rulesConfig,
        files: ['**/*.{ts,tsx,js}'],
        languageOptions: {
            parserOptions: {
                tsconfigRootDir: '.',
                project: [
                    './tsconfig.json',
                    './tsconfig.eslint.json',
                    './packages/client/tsconfig.app.json',
                    './packages/client/tsconfig.node.json',
                    './packages/common/tsconfig.json',
                    './packages/functions/tsconfig.json'
                ]
            }
        },
    },
)
