import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}",
    "./components/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          container: "hsl(var(--primary-container))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        tertiary: {
          DEFAULT: "hsl(var(--tertiary))",
          foreground: "hsl(var(--tertiary-foreground))",
          container: "hsl(var(--tertiary-container))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        error: {
          DEFAULT: "hsl(var(--error))",
          container: "hsl(var(--error-container))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        surface: {
          DEFAULT: "hsl(var(--surface))",
          container: "hsl(var(--surface-container))",
          "container-low": "hsl(var(--surface-container-low))",
          "container-lowest": "hsl(var(--surface-container-lowest))",
          "container-high": "hsl(var(--surface-container-high))",
          "container-highest": "hsl(var(--surface-container-highest))",
        },
        "on-surface": {
          DEFAULT: "hsl(var(--on-surface))",
          variant: "hsl(var(--on-surface-variant))",
        },
        outline: {
          DEFAULT: "hsl(var(--outline))",
          variant: "hsl(var(--outline-variant))",
        },
        // Trawell IQ Brand System Colors (Purple + Persian Green + White)
        navy: "#0C1A2E",
        ink: "#1A3347",
        hint: "#8FAEC4",
        purple: {
          DEFAULT: "#481268",
          dark: "#340A4D",
          light: "#5B1983",
          accent: "#6B1D9B",
          soft: "#F5EEFA",
        },
        teal: {
          DEFAULT: "#0f172a",
          dark: "#020617",
          light: "#1e293b",
          soft: "#f8fafc",
        },
        persian: {
          DEFAULT: "#0f172a",
          dark: "#020617",
          light: "#1e293b",
        },
        // ── TravlTik Brand Green (replaces scattered emerald-500 usage) ──
        brand: {
          DEFAULT: "#00b070",
          hover:   "#008f5a",
          light:   "#e2f7ee",
          mint:    "#00c985",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["'Manrope'", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        heading: ["'Manrope'", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        display: ["'Manrope'", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        manrope: ["'Manrope'", "-apple-system", "sans-serif"],
        inter: ["'Manrope'", "-apple-system", "sans-serif"],
        "plus-jakarta": ["'Manrope'", "-apple-system", "sans-serif"],
        plusjakarta: ["'Manrope'", "-apple-system", "sans-serif"],
        jakarta: ["'Manrope'", "-apple-system", "sans-serif"],
        google: ["'Manrope'", "-apple-system", "sans-serif"],
        montserrat: ["'Manrope'", "-apple-system", "sans-serif"],
        roboto: ["'Manrope'", "-apple-system", "sans-serif"],
        sora: ["'Manrope'", "-apple-system", "sans-serif"],
        dmsans: ["'Manrope'", "-apple-system", "sans-serif"],
        poppins: ["'Manrope'", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        "apple-xs": "0 1px 2px rgba(0, 0, 0, 0.03), 0 1px 1px rgba(0, 0, 0, 0.02)",
        "apple-sm": "0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)",
        "apple-md": "0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(0, 0, 0, 0.03)",
        "apple-lg": "0 12px 32px -4px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)",
        "apple-glass": "inset 0 1px 0 0 rgba(255, 255, 255, 0.9), 0 8px 28px -4px rgba(15, 23, 42, 0.06)",
        "editorial": "0 1px 4px rgba(0,0,0,0.06)",
        "editorial-lg": "0 4px 12px rgba(0,0,0,0.08)",
        "editorial-xl": "0 8px 30px rgba(0,0,0,0.08)",
        "card": "0 1px 3px rgba(0,0,0,0.03), 0 6px 18px -4px rgba(15,23,42,0.04)",
        "card-hover": "0 4px 20px rgba(14,165,233,.12), 0 8px 28px rgba(12,26,52,.06)",
        "premium-card": "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.03)",
        "premium-card-hover": "0 16px 32px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
        "luxury": "0 4px 20px -4px rgba(0, 0, 0, 0.08)",
        "luxury-hover": "0 12px 40px -8px rgba(0, 0, 0, 0.12)",
        "luxury-glow": "0 8px 30px -4px rgba(46, 125, 50, 0.3)",
        "shadow-card": "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)",
        "shadow-float": "0 18px 40px -18px rgba(0,0,0,0.35)",
        "lovable-card": "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)",
        "lovable-float": "0 18px 40px -18px rgba(0,0,0,0.35)",
      },
      backgroundImage: {
        "gradient-brand": "linear-gradient(135deg, oklch(0.72 0.16 165), oklch(0.55 0.19 292))",
        "brand-gradient": "linear-gradient(135deg, oklch(0.72 0.16 165), oklch(0.55 0.19 292))",
      },
      transitionTimingFunction: {
        "luxury": "cubic-bezier(0.4, 0, 0.2, 1)",
        "lovable": "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.3s ease-out forwards",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
