import { streamChatMessage } from "./src/services/openRouterService";
import { readFileSync } from "fs";
import { join } from "path";

const publicDir = join(import.meta.dir, "public");
const htmlPath = join(publicDir, "index.html");
const cssPath = join(publicDir, "style.css");
const jsPath = join(publicDir, "script.js");

const htmlContent = readFileSync(htmlPath, "utf-8");
const cssContent = readFileSync(cssPath, "utf-8");
const jsContent = readFileSync(jsPath, "utf-8");

const server = Bun.serve({
  port: 3000,
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response(htmlContent, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (request.method === "GET" && url.pathname === "/style.css") {
      return new Response(cssContent, {
        headers: { "Content-Type": "text/css; charset=utf-8" },
      });
    }

    if (request.method === "GET" && url.pathname === "/script.js") {
      return new Response(jsContent, {
        headers: { "Content-Type": "application/javascript; charset=utf-8" },
      });
    }

    if (request.method === "GET" && url.pathname === "/noSe") {
      return new Response(
        JSON.stringify({ message: "Respuesta del endpoint /noSe" }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    if (request.method === "POST" && url.pathname === "/chat") {
      try {
        const body = (await request.json()) as { message?: string };
        const { message } = body;

        if (!message) {
          return new Response(
            JSON.stringify({ error: "El campo 'message' es requerido" }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }

        const stream = await streamChatMessage({ message });

        return new Response(stream, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Transfer-Encoding": "chunked",
          },
        });
      } catch (error) {
        console.error("Error en /chat:", error);
        return new Response(
          JSON.stringify({
            error: "Error al procesar la solicitud",
            details: error instanceof Error ? error.message : String(error),
          }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return new Response("Endpoint no encontrado", { status: 404 });
  },
});

console.log(`🚀 Servidor escuchando en http://localhost:${server.port}`);
