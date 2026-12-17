import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const staticFiles = new Map([
  ["/", ["../index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["../index.html", "text/html; charset=utf-8"]],
  ["/analytics", ["../index.html", "text/html; charset=utf-8"]],
  ["/map", ["../index.html", "text/html; charset=utf-8"]],
  ["/data", ["../index.html", "text/html; charset=utf-8"]],
  ["/assets/css/style.css", ["../assets/css/style.css", "text/css; charset=utf-8"]],
  ["/assets/images/leak-photo-example.jpg", ["../assets/images/leak-photo-example.jpg", "image/jpeg"]],
  ["/assets/images/nurek-reservoir.jpg", ["../assets/images/nurek-reservoir.jpg", "image/jpeg"]],
  ["/assets/copy_3B5709B6-2ECD-4A73-BA28-0DE941A6E3FC.mp4", ["../assets/copy_3B5709B6-2ECD-4A73-BA28-0DE941A6E3FC.mp4", "video/mp4"]],
  ["/assets/js/navigation.js", ["../assets/js/navigation.js", "text/javascript; charset=utf-8"]],
  ["/assets/js/map.js", ["../assets/js/map.js", "text/javascript; charset=utf-8"]],
  ["/assets/js/app.js", ["../assets/js/app.js", "text/javascript; charset=utf-8"]]
]);

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname.replace(/\/+$/, "") || "/";
  if (request.method !== "GET") {
    response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Method not allowed");
    return;
  }

  const staticFile = staticFiles.get(pathname);
  if (!staticFile) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  try {
    const [relativePath, contentType] = staticFile;
    const contents = await readFile(new URL(relativePath, import.meta.url));
    response.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-store"
    });
    response.end(contents);
  } catch (error) {
    console.error(`Unable to serve ${pathname}:`, error);
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Unable to load page resource");
  }
});

const port = Number(process.env.PORT ?? 3000);
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the other server or choose another port with PORT=3001.`);
  } else {
    console.error("Unable to start the web server:", error);
  }
  process.exitCode = 1;
});

server.listen(port, () => {
  console.log(`Water monitoring is available at http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close());
}
