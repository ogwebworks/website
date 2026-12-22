/**
 * Cloudflare Worker entry (free Workers plan, commercial use allowed).
 * - /api/proposal -> form handler
 * - known bot-probe paths -> 410 Gone (see gone.ts)
 * - everything else -> static Next.js export in ./out (served by the ASSETS binding)
 */
import { goneResponse, isGone } from "./gone";
import { handleProposal } from "./proposal";

type Env = { ASSETS: { fetch: (req: Request) => Promise<Response> } };

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/proposal") {
      if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
      return handleProposal(request);
    }
    if (isGone(pathname)) return goneResponse();
    return env.ASSETS.fetch(request);
  },
};

export default worker;
