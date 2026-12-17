import { getRequestListener } from "@hono/node-server";
import { createServer } from "node:http";
import { createServer as createSecureServer } from "node:https";
import { Hono } from "hono";
export type ListenOption = {
  port: number;
  hostname: string;
  https?: { key: string; cert: string };
};
export type AppServer = {
  close(force?: boolean): Promise<void>;
};

export function listenHttpServer(hono: Hono, { hostname, port, https }: ListenOption) {
  return new Promise<AppServer>((resolve, reject) => {
    const listener = getRequestListener(hono.fetch);
    const server = https ? createSecureServer(https, listener) : createServer(listener);
    server.once("error", reject);
    server.listen(port, hostname, () => {
      server.off("error", reject);
      resolve({
        close(force) {
          return new Promise<void>((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
            if (force) server.closeAllConnections();
          });
        },
      });
    });
  });
}
