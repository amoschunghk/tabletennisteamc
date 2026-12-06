import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        team: {
          cream: "#FFF9C4",
          green: "#2E7D32",
          greenDark: "#1B5E20",
          notice: "#FF9800",
          admin: "#4285F4",
          teach: "#EA4335",
          attend: "#FBBC05",
          leave: "#34A853",
          contact: "#9C27B0",
          whatsapp: "#25D366",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
