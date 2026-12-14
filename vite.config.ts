import { sveltekit } from "@sveltejs/kit/vite";
import { getRequest, setResponse } from "@sveltejs/kit/node";
import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from "vite";
import { handleChat } from "./src/lib/server/assistant.ts";

function chat(server: ViteDevServer | PreviewServer) {
  const env = loadEnv(server.config.mode, process.cwd(), "GEMINI_");
  server.middlewares.use(async (req, res, next) => {
    if (req.url !== "/api/chat") return next();
    try {
      const base = `http${server.config.server.https ? "s" : ""}://${req.headers.host}`;
      const request = await getRequest({ request: req, base, bodySizeLimit: 65536 });
      await setResponse(res, await handleChat(request, env));
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    }
  });
}

export default defineConfig({
  plugins: [{ name: "portfolio-chat", configureServer: chat, configurePreviewServer: chat }, sveltekit()],
});
