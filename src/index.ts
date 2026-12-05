import { WorkerEntrypoint } from "cloudflare:workers";
import { Hono } from "hono";
import { coachIconPath, fetchAsset } from "./data";
import {
  getCoach,
  getCoachPlaybook,
  getPlaybook,
  listCoaches,
} from "./model";
import { payment } from "./payment";

export type {
  Coach,
  CoachDetail,
  CoachPlaybook,
  Play,
  Playbook,
  Tag,
} from "./model";

type Bindings = {
  ASSETS: Fetcher;
  /** Set to "true" to serve the public entrypoint without payment (local dev). */
  X402_DISABLED?: string;
};
type Env = { Bindings: Bindings };

const app = new Hono<Env>()
  .get("/", (c) => c.text("playbook-note api"))
  .get("/coaches", async (c) => c.json(await listCoaches(c.env.ASSETS)))
  .get("/coaches/:id", async (c) => {
    const coach = await getCoach(c.env.ASSETS, c.req.param("id"));
    return coach
      ? c.json(coach, 200)
      : c.json({ error: "Coach not found" }, 404);
  })
  .get("/coaches/:id/icon", async (c) => {
    const res = await fetchAsset(
      c.env.ASSETS,
      coachIconPath(c.req.param("id")),
    );
    if (!res.ok) return c.json({ error: "Icon not found" }, 404);
    const icon = new Response(res.body, res);
    icon.headers.set("Cache-Control", "public, max-age=86400");
    return icon;
  })
  .get("/coaches/:id/playbooks/:playbookId", async (c) => {
    const { id, playbookId } = c.req.param();
    const playbook = await getCoachPlaybook(c.env.ASSETS, id, playbookId);
    return playbook
      ? c.json(playbook, 200)
      : c.json({ error: "Playbook not found for this coach" }, 404);
  })
  .get("/playbooks/:id", async (c) => {
    const playbook = await getPlaybook(c.env.ASSETS, c.req.param("id"));
    return playbook
      ? c.json(playbook, 200)
      : c.json({ error: "Playbook not found" }, 404);
  });

export type AppType = typeof app;

/** Public entrypoint: every endpoint, including /, requires an x402 payment. */
export default new Hono<Env>()
  .use((c, next) =>
    c.env.X402_DISABLED === "true" ? next() : payment(c, next),
  )
  .route("/", app);

/**
 * Entrypoint for service bindings only (unreachable from the internet), so the
 * web frontend reads the data without paying.
 */
export class Internal extends WorkerEntrypoint<Bindings> {
  fetch(request: Request) {
    return app.fetch(request, this.env, this.ctx);
  }
}
