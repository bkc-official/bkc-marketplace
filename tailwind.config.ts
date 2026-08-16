import type { Config } from "tailwindcss";

/**
 * BKC design tokens.
 *
 * Direction: campus notice-board, not generic marketplace-SaaS. Deep
 * indigo-navy (the color of a college blazer / library signage) as the
 * anchor, paired with a warm marigold accent (India-campus, hand-painted
 * hostel signage color) used sparingly for actions and the verified badge.
 * Avoids the generic cream+terracotta and near-black+neon looks.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f4f5f8",
          100: "#e6e8ef",
          400: "#5b6478",
          600: "#333c52",
          800: "#1c2438",
          900: "#12172a", // primary background / text anchor
        },
        marigold: {
          400: "#f5a524",
          500: "#e8940f", // primary action color
          600: "#c77b06",
        },
        verified: {
          500: "#1a9e6b", // BKC Verified green, used only for the badge/trust signals
        },
        paper: "#fbfaf7", // card background, slightly warm off-white (notice paper)
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        card: "0.625rem",
      },
    },
  },
  plugins: [],
};

export default config;
