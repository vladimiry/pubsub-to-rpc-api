// @ts-check
import {createTypeScriptImportResolver} from "eslint-import-resolver-typescript";
import {defineConfig} from "eslint/config";
import {importX} from "eslint-plugin-import-x";
import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import {configs as tseslintConfigs} from "typescript-eslint";

export default defineConfig(
    {
        ignores: ["node_modules/**", "lib/**", "output/**"],
    },
    {
        files: ["**/*.{js,mjs,ts}"],
        plugins: {
            "@stylistic": stylistic,
        },
        extends: [
            js.configs.recommended,
            tseslintConfigs.recommended,
            importX.flatConfigs.recommended,
            importX.flatConfigs.typescript,
        ],
        settings: {
            "import-x/resolver-next": [
                createTypeScriptImportResolver(),
            ],
        },
        rules: {
            "@stylistic/max-len": ["error", {code: 140}],
            "@stylistic/quotes": ["error", "double", {avoidEscape: true, allowTemplateLiterals: "avoidEscape"}],
            "import-x/no-restricted-paths": [
                "error",
                {
                    zones: [
                        {
                            target: "./test/**/*",
                            from: "./src/**/*",
                            message: "Files in test/ cannot import directly from src/.",
                        },
                        {
                            target: "./src/example/**/*",
                            from: "./src/**/*",
                            except: ["**/example/**/*"],
                            message: "Files in src/example/ can only import from inside src/example/.",
                        },
                    ],
                },
            ],
        },
    },
);
