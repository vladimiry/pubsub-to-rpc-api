export default {
    extensions: ["js", "ts"],
    files: [
        "test/**/*.{spec,test}.{ts,js}",
        "src/example/**/*.{spec,test}.{ts,js}",
    ],
    nodeArguments: [
        "--import=tsx/esm",
    ],
    timeout: "120s",
    verbose: true,
};
