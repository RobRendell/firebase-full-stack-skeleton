import globals from 'globals'
import tseslint from 'typescript-eslint'

import rulesConfig from '../../eslint.rules.config.js';

export default tseslint.config(
    {
        extends: rulesConfig,
        languageOptions: {
            globals: globals.node
        },
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    "patterns": ["../**/client", "../**/functions"]
                }
            ]
        }
    }
)
