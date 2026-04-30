import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import Inspect from "vite-plugin-inspect";

// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   // esbuild: {
//   //   drop: ["console"],
//   // },
//   assetsInclude: ["**/*.lottie"],
// });

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    Inspect(),
    visualizer({
      filename: "dist/bundle-visualizer.html",
      template: "treemap", // 'sunburst', 'network'
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  // build: {
  //   minify: "esbuild",
  // },
  assetsInclude: ["**/*.lottie"],
});

// build: {
//   rollupOptions: {
//     plugins: [visualizer()]
//   }
// }
// Inspect({
//   enabled: true, // optional, auto-enabled in dev
// build: true,
//npx serve .vite-inspect

//   // outputDir: '.vite-inspect'  // customize output
// }),
// build: {
//   rollupOptions: {
//     output: {
//       manualChunks: {
//         vendor: ["react", "react-dom"],
//       },
//     },
//   },
// },
