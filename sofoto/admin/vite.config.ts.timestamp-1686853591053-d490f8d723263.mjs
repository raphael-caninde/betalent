// vite.config.ts
import react from "file:///C:/Users/Kaller/Documents/GitHub/S%C3%B3Fotos/admin/node_modules/@vitejs/plugin-react/dist/index.mjs";
import path from "path";
import { defineConfig } from "file:///C:/Users/Kaller/Documents/GitHub/S%C3%B3Fotos/admin/node_modules/vite/dist/node/index.js";
import svgr from "file:///C:/Users/Kaller/Documents/GitHub/S%C3%B3Fotos/admin/node_modules/vite-plugin-svgr/dist/index.mjs";
var __vite_injected_original_dirname = "C:\\Users\\Kaller\\Documents\\GitHub\\S\xF3Fotos\\admin";
var vite_config_default = defineConfig({
  resolve: {
    alias: {
      "@/atoms": path.resolve(__vite_injected_original_dirname, "./src/components/atoms"),
      "@/molecules": path.resolve(__vite_injected_original_dirname, "./src/components/molecules"),
      "@/organisms": path.resolve(__vite_injected_original_dirname, "./src/components/organisms"),
      "@": path.resolve(__vite_injected_original_dirname, "./src")
    }
  },
  plugins: [react(), svgr({})],
  define: {
    "process.env": {}
  },
  test: {
    globals: true,
    environment: "jsdom",
    exclude: ["node_modules", "dist", ".idea", ".git", ".cache"],
    setupFiles: ["src/test/setup.ts"]
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxLYWxsZXJcXFxcRG9jdW1lbnRzXFxcXEdpdEh1YlxcXFxTXHUwMEYzRm90b3NcXFxcYWRtaW5cIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEthbGxlclxcXFxEb2N1bWVudHNcXFxcR2l0SHViXFxcXFNcdTAwRjNGb3Rvc1xcXFxhZG1pblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvS2FsbGVyL0RvY3VtZW50cy9HaXRIdWIvUyVDMyVCM0ZvdG9zL2FkbWluL3ZpdGUuY29uZmlnLnRzXCI7Ly8vIDxyZWZlcmVuY2UgdHlwZXM9XCJ2aXRlc3RcIiAvPlxyXG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnXHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnXHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gJ3ZpdGUnXHJcbmltcG9ydCBzdmdyIGZyb20gJ3ZpdGUtcGx1Z2luLXN2Z3InXHJcblxyXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG5cdHJlc29sdmU6IHtcclxuXHRcdGFsaWFzOiB7XHJcblx0XHRcdCdAL2F0b21zJzogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJy4vc3JjL2NvbXBvbmVudHMvYXRvbXMnKSxcclxuXHRcdFx0J0AvbW9sZWN1bGVzJzogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJy4vc3JjL2NvbXBvbmVudHMvbW9sZWN1bGVzJyksXHJcblx0XHRcdCdAL29yZ2FuaXNtcyc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYy9jb21wb25lbnRzL29yZ2FuaXNtcycpLFxyXG5cdFx0XHQnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYycpLFxyXG5cdFx0fSxcclxuXHR9LFxyXG5cdHBsdWdpbnM6IFtyZWFjdCgpLCBzdmdyKHt9KV0sXHJcblx0ZGVmaW5lOiB7XHJcblx0XHQncHJvY2Vzcy5lbnYnOiB7fSxcclxuXHR9LFxyXG5cdHRlc3Q6IHtcclxuXHRcdGdsb2JhbHM6IHRydWUsXHJcblx0XHRlbnZpcm9ubWVudDogJ2pzZG9tJyxcclxuXHRcdGV4Y2x1ZGU6IFsnbm9kZV9tb2R1bGVzJywgJ2Rpc3QnLCAnLmlkZWEnLCAnLmdpdCcsICcuY2FjaGUnXSxcclxuXHRcdHNldHVwRmlsZXM6IFsnc3JjL3Rlc3Qvc2V0dXAudHMnXSxcclxuXHR9LFxyXG59KVxyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQ0EsT0FBTyxXQUFXO0FBQ2xCLE9BQU8sVUFBVTtBQUNqQixTQUFTLG9CQUFvQjtBQUM3QixPQUFPLFVBQVU7QUFKakIsSUFBTSxtQ0FBbUM7QUFPekMsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDM0IsU0FBUztBQUFBLElBQ1IsT0FBTztBQUFBLE1BQ04sV0FBVyxLQUFLLFFBQVEsa0NBQVcsd0JBQXdCO0FBQUEsTUFDM0QsZUFBZSxLQUFLLFFBQVEsa0NBQVcsNEJBQTRCO0FBQUEsTUFDbkUsZUFBZSxLQUFLLFFBQVEsa0NBQVcsNEJBQTRCO0FBQUEsTUFDbkUsS0FBSyxLQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLElBQ3JDO0FBQUEsRUFDRDtBQUFBLEVBQ0EsU0FBUyxDQUFDLE1BQU0sR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDO0FBQUEsRUFDM0IsUUFBUTtBQUFBLElBQ1AsZUFBZSxDQUFDO0FBQUEsRUFDakI7QUFBQSxFQUNBLE1BQU07QUFBQSxJQUNMLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLFNBQVMsQ0FBQyxnQkFBZ0IsUUFBUSxTQUFTLFFBQVEsUUFBUTtBQUFBLElBQzNELFlBQVksQ0FBQyxtQkFBbUI7QUFBQSxFQUNqQztBQUNELENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
