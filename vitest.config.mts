import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**", "e2e/**"],
    coverage: {
      provider: "v8",
      // Logic-bearing code only: pure libs, hooks, the API route and the interactive client islands.
      include: [
        "lib/**/*.ts",
        "hooks/**/*.ts",
        "app/api/**/*.ts",
        "components/ContactForm.tsx",
        "components/CopyEmailButton.tsx",
        "components/Navbar.tsx",
        "components/ScrollRegion.tsx",
      ],
      exclude: ["**/*.test.{ts,tsx}"],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
