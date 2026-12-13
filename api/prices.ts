import { labels, parse, latest, type Dataset } from "../shared/life.js";
import type { IncomingMessage, ServerResponse } from "node:http";
export async function load() {
  const data = Object.fromEntries(
    await Promise.all(
      Object.keys(labels).map(async (id) => {
        const res = await fetch(
          "https://fred.stlouisfed.org/graph/fredgraph.csv?id=" + id,
          { signal: AbortSignal.timeout(8500) },
        );
        if (!res.ok) throw Error(id);
        const series = parse(await res.text(), id);
        if (Object.keys(series).length < 450) throw Error(id);
        return [id, series];
      }),
    ),
  ) as Dataset;
  if (!latest(data)) throw Error("No overlap");
  return data;
}
export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    const data = await load();
    res.setHeader(
      "Cache-Control",
      "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    );
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  } catch {
    res.statusCode = 503;
    res.end("Unavailable");
  }
}
