import { preview } from "vite";

const host = "127.0.0.1";
const port = 4173;
export const baseURL = `http://${host}:${port}`;

export default async function startPreview() {
  const server = await preview({ preview: { host, port, strictPort: true } });
  return () => server.close();
}
