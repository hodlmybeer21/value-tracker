import { labels, parse, latest, type Dataset } from "../shared/life.js";
import type { IncomingMessage, ServerResponse } from "node:http";
import baseline from "../client/src/data/monthly.json" with { type: "json" };
export async function bulk() {
  const ids = (Object.keys(labels) as (keyof Dataset)[]).map(
    (id) =>
      [
        id,
        id === "CPIAUCNS"
          ? "CUUR0000SA0"
          : id === "AHETPI"
            ? "CES0500000008"
            : id,
      ] as const,
  );
  const response = await fetch(
    "https://api.bls.gov/publicAPI/v1/timeseries/data/",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seriesid: ids.map(([, code]) => code) }),
      signal: AbortSignal.timeout(9000),
    },
  );
  if (!response.ok) throw Error("BLS " + response.status);
  const result = await response.json();
  if (result.status !== "REQUEST_SUCCEEDED") throw Error("BLS unavailable");
  const output: Dataset = structuredClone(baseline);
  for (const [id, code] of ids) {
    const rows =
      result.Results.series.find(
        (item: { seriesID: string }) => item.seriesID === code,
      )?.data ?? [];
    let newest = "";
    for (const { year, period, value } of rows) {
      if (
        !/^M(0[1-9]|1[0-2])$/.test(period) ||
        !/^20[0-9]{2}$/.test(year) ||
        !Number.isFinite(+value) ||
        +value <= 0
      )
        continue;
      const key = year + "-" + period.slice(1);
      output[id][key] = +value;
      if (key > newest) newest = key;
    }
    if (newest < latest(baseline)) throw Error("Missing BLS series " + code);
  }
  return output;
}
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
    const data = await bulk().catch((error) => {
      console.warn("BLS refresh failed", error.message);
      return load();
    });
    res.setHeader(
      "Cache-Control",
      "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    );
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  } catch (error) {
    console.error("Price refresh failed", error);
    res.statusCode = 503;
    res.end("Unavailable");
  }
}
