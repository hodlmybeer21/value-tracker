import { useState, useEffect } from "react";
import { ArrowUpRight, Download, Link2, TrendingDown } from "lucide-react";
import { labels, latest, compare, type Dataset } from "@shared/life";
import snapshot from "../data/monthly.json";
import { GEN_ITEMS, ASSETS } from "../data/generations";
import "./lifetime.css";
const money = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: v < 100 ? 2 : 0,
  });
const ids = Object.keys(labels) as (keyof Dataset)[];
const when = (date: string) =>
  new Date(date + "-01T00:00:00Z").toLocaleString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const link = (id: string) => "https://fred.stlouisfed.org/series/" + id;
const archive = GEN_ITEMS.filter((i) =>
  ["home", "gas", "groceries", "rent"].includes(i.id),
);
const initial = Number(new URLSearchParams(location.search).get("year"));
export default function Lifetime() {
  const [data, set] = useState<Dataset>(snapshot),
    [year, choose] = useState(
      Number.isInteger(initial) &&
        initial >= 1970 &&
        initial < Number(latest(snapshot).slice(0,4))
        ? initial
        : 1985,
    ),
    [salary, input] = useState("50000"),
    [message, note] = useState(""),
    [unit, switchTo] = useState<"usd" | "gold" | "btc" | "spy">("usd");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/prices", { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => {
        if (
          ids.every(
            (k) =>
              d[k] &&
              Object.keys(snapshot[k]).every(
                (m) => Number.isFinite(d[k][m]) && d[k][m] > 0,
              ),
          ) &&
          latest(d) >= latest(snapshot)
        )
          {set(d); if(initial>=Number(latest(snapshot).slice(0,4))&&Number.isInteger(initial)&&initial<Number(latest(d).slice(0,4)))choose(initial);}
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const end = latest(data),
    start = year + end.slice(4),
    period = when(start) + " → " + when(end),
    pay = Number(salary),
    valid = pay >= 1 && pay <= 1e9,
    ratio = compare(data.CPIAUCNS, year, end, 100),
    same = valid ? compare(data.CPIAUCNS, year, end, pay) : null;
  const url = location.origin + "/?year=" + year;
  const rows = ids.slice(1).map((id) => {
    const c = compare(data[id], year, end, 100);
    return { id, delta: c ? c.required - 100 : null };
  });
  const range = Math.max(100, ...rows.map((r) => Math.abs(r.delta ?? 0)));
  const pct = (n: number) => (n > 0 ? "+" : "") + n.toFixed(1) + "%";
  function save() {
    if (!ratio) return;
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1080;
    const x = c.getContext("2d")!;
    x.fillStyle = "#092e26";
    x.fillRect(0, 0, 1080, 1080);
    function line(text: string, y: number, size: number, color = "#fff") {
      x.fillStyle = color;
      x.font = `bold ${size}px Arial`;
      x.fillText(text, 72, y, 936);
    }
    line("VALUE TRACKER    /    " + period, 110, 36, "#adf689");
    line("What $100 buys now", 224, 70);
    line(money(ratio.remaining), 400, 154, "#adf689");
    line("in " + when(start) + " dollars • U.S. CPI-U", 470, 39);
    rows.forEach(({ id, delta }, i) =>
      line(
        labels[id] + "    " + (delta === null ? "No data" : pct(delta)),
        570 + i * 57,
        37,
      ),
    );
    line("BLS via FRED   /   tracker.goodbotai.tech", 1000, 32, "#adf689");
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `value-${year}.png`;
    a.click();
  }
  return (
    <div className="vt">
      <div className="sheet">
        <nav>
          <strong>
            <TrendingDown /> Value Tracker
          </strong>
          <a href="/explore">Item charts ↗</a>
        </nav>
        <section className="spread">
          <div>
            <small>US purchasing power · {when(end)}</small>
            <h1>How far does your dollar go?</h1>
            <p>
              Start with your birth year, your first paycheck or the year you
              bought your home.
            </p>
            <label>
              Compare from
              <select
                id="start"
                value={year}
                onChange={(e) => {
                  choose(+e.target.value);
                  note("");
                }}
              >
                {Array.from({ length: +end.slice(0, 4) - 1970 }, (_, i) => (
                  <option key={i}>{1970 + i}</option>
                ))}
              </select>
            </label>
          </div>
          <article aria-live="polite">
            <small>{period}</small>
            {ratio ? (
              <>
                <h2>{money(ratio.remaining)}</h2>
                <p>
                  What $100 in {when(end)} buys in {when(start)} dollars.
                </p>
                <div className="track">
                  <div
                    style={{ width: Math.min(100, ratio.remaining) + "%" }}
                  />
                </div>
                <p>
                  To match $100 from {year}, you’d need{" "}
                  <b>{money(ratio.required)}</b> in {when(end)}.
                </p>
                <div className="actions">
                  <button id="save" onClick={save}>
                    <Download />
                    Save image
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(url);
                        note("Year link copied • salary excluded");
                      } catch {
                        note(url);
                      }
                    }}
                  >
                    <Link2 />
                    Copy link
                  </button>
                </div>
                {message && <p>{message}</p>}
              </>
            ) : (
              <p>No matching CPI observation. Try another year.</p>
            )}
          </article>
        </section>
        <section className="spread below">
          <div>
            <small>Household calculator</small>
            <h2>What would you need to earn?</h2>
            <label>
              Annual pay in {year} ($)
              <input
                id="salary"
                type="number"
                min="1"
                max="1000000000"
                inputMode="decimal"
                value={salary}
                onChange={(e) => input(e.target.value)}
              />
            </label>
            <p>
              Gross income. Your salary stays on this device and out of shared
              results.
            </p>
          </div>
          <div aria-live="polite">
            {same ? (
              <>
                <small>Equivalent pay · {when(end)}</small>
                <h2 id="equivalent">{money(same.required)}</h2>
                <p>
                  Same buying power, based on the national CPI, not your
                  individual expenses.
                </p>
                {archive
                  .filter((i) => i.values[year])
                  .map((i) => (
                    <p key={i.id}>
                      <b>{i.name}</b> · {money(i.values[year])} in {year}
                      <br />
                      {(pay / i.values[year]).toLocaleString("en-US", {
                        maximumSignificantDigits: 3,
                      })}{" "}
                      {i.id === "home"
                        ? "homes"
                        : i.id === "rent"
                          ? "months"
                          : i.id === "gas"
                            ? "gallons"
                            : "baskets"}{" "}
                      per annual salary ·{" "}
                      {((2080 * i.values[year]) / pay).toLocaleString("en-US", {
                        maximumSignificantDigits: 3,
                      })}{" "}
                      hours each
                    </p>
                  ))}
                <p>
                  At 2,080 hours/year before taxes. Full purchase prices, not
                  financing. Basket: bread (1 lb), eggs (dozen) and milk
                  (gallon). Annual data below.
                </p>
              </>
            ) : (
              <p>
                {valid
                  ? "No matching month."
                  : "Enter a salary from $1 to $1 billion."}
              </p>
            )}
          </div>
        </section>
        <section className="below">
          <small>{period} · US averages</small>
          <h2>Did wages keep up?</h2>
          {rows.map(({ id, delta }) => (
            <a className="row" key={id} href={link(id)}>
              <b>{labels[id]} ↗</b>
              <span>{delta === null ? "No data" : pct(delta)}</span>
              <i
                style={{
                  width: (Math.abs(delta ?? 0) / range) * 100 + "%",
                  background: id === "AHETPI" ? "#21704a" : "#d8733f",
                }}
              />
            </a>
          ))}
          <p>
            Same calendar month, not annual averages. BLS via FRED:{" "}
            <a href={link("CPIAUCNS")}>CPI-U</a> and category indexes, regular
            unleaded price per gallon and seasonally adjusted hourly earnings of
            private production and nonsupervisory workers. Select a row for its
            source.{" "}
            {data === snapshot ? "Saved data" : "Automatic daily refresh"} ·
            latest shared month: {when(end)}.
          </p>
        </section>
        <section className="below">
          <small>Annual archive · through 2025</small>
          <h2>Change the measuring stick.</h2>
          <div className="actions">
            {(["usd", "gold", "btc", "spy"] as const).map((k) => (
              <button
                key={k}
                aria-pressed={unit === k}
                onClick={() => switchTo(k)}
              >
                {k === "usd" ? "Dollars" : ASSETS[k].name}
              </button>
            ))}
          </div>
          {archive.map((i) => {
            const last = Math.min(
              2025,
              Math.max(...Object.keys(i.values).map(Number)),
            );
            function value(y: number) {
              const d = unit === "usd" ? 1 : ASSETS[unit].values[y];
              if (!d || !i.values[y]) return "No data";
              return unit === "usd"
                ? money(i.values[y])
                : (i.values[y] / d).toLocaleString("en-US", {
                    maximumSignificantDigits: 4,
                  }) +
                    " " +
                    ASSETS[unit].unit;
            }
            return (
              <div className="entry" key={i.id}>
                <a href={i.sources[0].url}>{i.name} ↗</a>
                <p>{i.per}</p>
                {year > last ? (
                  "No data for " + year
                ) : (
                  <b>
                    {year}: {value(year)}{" "}
                    {year !== last && (
                      <>
                        {" "}
                        → {last}: {value(last)}
                      </>
                    )}
                  </b>
                )}
              </div>
            );
          })}
          <p>
            October 2026 archive. New homes: mean of quarterly medians. Rent:
            ACS survey. Gas, groceries and gold: annual averages. Bitcoin and
            SPY: year-end closes without dividends; before 1993, S&P index ÷ 10
            substitutes for SPY. Missing years aren’t estimated.{" "}
            <a href="/explore">Charts & sources →</a>
          </p>
        </section>
        <footer>
          <a href={"/generations?kid=" + year}>
            Compare your child’s year <ArrowUpRight />
          </a>
          <a href="https://bitcoinhub.goodbotai.tech/">
            Learn about Bitcoin at BitcoinHub ↗
          </a>
          <a href="https://hodlmybeermacro.substack.com/">
            Read HODL My Beer Macro weekly ↗
          </a>
          <p>
            Free · No login · Educational only ·{" "}
            <a href="https://goodbotai.tech/">GoodBotAI</a>
          </p>
        </footer>
      </div>
    </div>
  );
}