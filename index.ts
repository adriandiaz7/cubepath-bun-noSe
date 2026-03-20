const server = Bun.serve({
  port: 3000,
  fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/noSe") {
      return new Response(
        JSON.stringify({ message: "Respuesta del endpoint /noSe" }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response("Endpoint no encontrado", { status: 404 });
  },
});

console.log(`🚀 Servidor escuchando en http://localhost:${server.port}`);
