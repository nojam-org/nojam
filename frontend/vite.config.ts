import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
      },
      manifest: {
        name: "NoJam",
        short_name: "NoJam",
        description: "Viabilità urbana della provincia di Trento",
        theme_color: "#1f6fb2",
        background_color: "#ffffff",
        display: "standalone",
        icons: [],
      },
    }),
  ],
});
