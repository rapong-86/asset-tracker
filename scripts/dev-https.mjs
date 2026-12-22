import { readFileSync } from "node:fs";
import { request as proxyRequest } from "node:http";
import { createServer } from "node:https";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const certificateDirectory = resolve(projectRoot, "storage/app/local-https");
const config = JSON.parse(readFileSync(resolve(certificateDirectory, "hosts.json"), "utf8"));
const allowedHosts = new Set(config.hosts.map((host) => host.toLowerCase()));
const passphrase = process.env.ASSET_TRACKER_HTTPS_PFX_PASSWORD;

if (!passphrase) {
    throw new Error("The local HTTPS certificate password is unavailable.");
}

const server = createServer(
    {
        pfx: readFileSync(resolve(certificateDirectory, "server.pfx")),
        passphrase,
    },
    (incomingRequest, outgoingResponse) => {
        let host;

        try {
            host = new URL(`https://${incomingRequest.headers.host}`).hostname.toLowerCase();
        } catch {
            outgoingResponse.writeHead(400);
            outgoingResponse.end("Invalid host header.");
            return;
        }

        if (!allowedHosts.has(host)) {
            outgoingResponse.writeHead(421);
            outgoingResponse.end("This host is not configured for local HTTPS.");
            return;
        }

        const forwardedHost = incomingRequest.headers.host;
        const upstream = proxyRequest(
            {
                hostname: "127.0.0.1",
                port: config.upstreamPort,
                path: incomingRequest.url,
                method: incomingRequest.method,
                headers: {
                    ...incomingRequest.headers,
                    host: `127.0.0.1:${config.upstreamPort}`,
                    "x-forwarded-for": incomingRequest.socket.remoteAddress ?? "",
                    "x-forwarded-host": forwardedHost,
                    "x-forwarded-port": String(config.port),
                    "x-forwarded-proto": "https",
                },
            },
            (upstreamResponse) => {
                outgoingResponse.writeHead(
                    upstreamResponse.statusCode ?? 502,
                    upstreamResponse.headers,
                );
                upstreamResponse.pipe(outgoingResponse);
            },
        );

        upstream.on("error", (error) => {
            console.error("Local Laravel server is unavailable:", error.message);

            if (!outgoingResponse.headersSent) {
                outgoingResponse.writeHead(502, {
                    "content-type": "text/plain; charset=utf-8",
                });
                outgoingResponse.end("The local Laravel server is unavailable.");
                return;
            }

            outgoingResponse.destroy(error);
        });

        incomingRequest.pipe(upstream);
    },
);

server.listen(config.port, config.bindAddress, () => {
    console.log(`Local HTTPS proxy listening at https://${config.bindAddress}:${config.port}`);
    console.log(`Forwarding requests to http://127.0.0.1:${config.upstreamPort}`);
});

server.on("error", (error) => {
    console.error("Could not start the local HTTPS proxy:", error.message);
    process.exitCode = 1;
});
