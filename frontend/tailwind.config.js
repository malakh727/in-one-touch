var config = {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                oat: "#f0eee9",
                ink: "#191919",
                sage: "#6ea383",
                clay: "#c86a4a",
                sand: "#d6d1c4",
                mist: "#f8f6f1"
            },
            fontFamily: {
                display: ["Georgia", "serif"],
                sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
                mono: ["IBM Plex Mono", "ui-monospace", "monospace"]
            },
            boxShadow: {
                panel: "0 20px 50px rgba(38, 32, 23, 0.08)"
            }
        }
    },
    plugins: []
};
export default config;
