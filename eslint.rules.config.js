import js from '@eslint/js'
import eslintPluginSimpleImportSort from 'eslint-plugin-simple-import-sort';
import tseslint from 'typescript-eslint'

export default tseslint.config(
    {
        extends: [js.configs.recommended, ...tseslint.configs.recommended],
        languageOptions: {
            ecmaVersion: 2020,
            sourceType: 'module'
        },
        plugins: {
            'simple-import-sort': eslintPluginSimpleImportSort
        },
        rules: {
            "@typescript-eslint/consistent-type-imports": "error",
            "simple-import-sort/imports": "error",
            "simple-import-sort/exports": "error"
        },
    },
)
