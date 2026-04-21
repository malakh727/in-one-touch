var config = {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                // semantic tokens backed by CSS vars — change on dark/light
                "c-bg": "var(--bg)",
                "c-panel": "var(--bg-panel)",
                "c-subtle": "var(--bg-subtle)",
                "c-border": "var(--border)",
                "c-text": "var(--text)",
                "c-soft": "var(--text-soft)",
                "c-faint": "var(--text-faint)",
                // accent palette (same in both modes)
                oat: "#f0eee9",
                ink: "#191919",
                sage: "#6ea383",
                clay: "#c86a4a",
                sand: "#d6d1c4",
                mist: "#f8f6f1",
            },
            fontFamily: {
                display: ["Instrument Serif", "Georgia", "serif"],
                sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
                mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
            },
            boxShadow: {
                panel: "0 20px 50px rgba(38, 32, 23, 0.08)",
                "panel-dark": "0 20px 50px rgba(0, 0, 0, 0.4)",
            },
        },
    },
    plugins: [],
};
export default config;
