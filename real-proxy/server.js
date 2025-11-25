import http from "http";
import net from "net";
import httpProxy from "http-proxy";

// Create the proxy server
const proxy = httpProxy.createProxyServer({});

// HTTP Proxy Handler
const server = http.createServer((req, res) => {
  // Expected format:
  // https://yourproxy.com/https://example.com/path
  const target = req.url.slice(1);

  if (!target.startsWith("http://") && !target.startsWith("https://")) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    return res.end(
      "Usage:\n\nVisit: http://yourproxy.com/https://example.com"
    );
  }

  proxy.web(req, res, { target }, (err) => {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Proxy Error: " + err.message);
  });
});

// HTTPS CONNECT tunneling
server.on("connect", (req, clientSocket, head) => {
  const [hostname, port] = req.url.split(":");

  const serverSocket = net.connect(port || 443, hostname, () => {
    clientSocket.write(
      "HTTP/1.1 200 Connection Established\r\n\r\n"
    );
    serverSocket.write(head);
    serverSocket.pipe(clientSocket);
    clientSocket.pipe(serverSocket);
  });

  serverSocket.on("error", () => clientSocket.end());
});

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log("Proxy running on port", PORT)
);
