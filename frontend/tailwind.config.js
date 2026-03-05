/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#060D1F",
          900: "#0B1E3D",
          800: "#0F2548",
          700: "#162B5B",
          600: "#1E3A6E",
        },
        neon: {
          cyan: "#00E5FF",
          blue: "#0099CC",
        },
        gold: "#FFC857",
        danger: "#FF4560",
        success: "#00E396",
      },
      fontFamily: {
        display: ["'Orbitron'", "monospace"],
        body: ["'Exo 2'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(0,229,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.03) 1px, transparent 1px)",
        "hero-gradient": "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,229,255,0.15) 0%, transparent 60%), linear-gradient(180deg, #060D1F 0%, #0B1E3D 100%)",
        "card-gradient": "linear-gradient(135deg, rgba(22,43,91,0.8) 0%, rgba(11,30,61,0.9) 100%)",
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "scan-line": "scan-line 3s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "data-stream": "data-stream 8s linear infinite",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0,229,255,0.3)" },
          "50%": { boxShadow: "0 0 30px rgba(0,229,255,0.7), 0 0 60px rgba(0,229,255,0.3)" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "data-stream": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
      },
      boxShadow: {
        "neon-sm": "0 0 8px rgba(0,229,255,0.4)",
        "neon-md": "0 0 20px rgba(0,229,255,0.5)",
        "neon-lg": "0 0 40px rgba(0,229,255,0.4), 0 0 80px rgba(0,229,255,0.2)",
        "gold-sm": "0 0 8px rgba(255,200,87,0.4)",
        "glass": "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
    },
  },
  plugins: [],
};
