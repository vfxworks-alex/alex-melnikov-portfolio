import { useMemo, useState } from "react";

// Claude token activity over the last 26 weeks, drawn like a contribution graph.
//
// SAMPLE DATA: the numbers are generated, not real usage. Each day's value comes from a
// hash of its date, so a given day always shows the same amount. To show real usage,
// replace tokensFor() with a lookup into exported daily totals.

const WEEKS = 26;
const DAY_MS = 86_400_000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function hash(n: number) {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function tokensFor(day: number, index: number, total: number) {
  const date = new Date(day * DAY_MS);
  const weekday = date.getUTCDay();
  const r = hash(day);
  const weekend = weekday === 0 || weekday === 6;

  if (r < (weekend ? 0.45 : 0.08)) {
    return 0;
  }

  const trend = 0.55 + 0.75 * (index / total);
  const spike = hash(day * 7 + 3) > 0.92 ? 2.4 : 1;
  const base = weekend ? 0.35 : 1;

  return Math.round((0.25 + r * 1.6) * base * trend * spike * 1_000_000);
}

function formatTokens(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  }

  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}K`;
  }

  return String(value);
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

type Cell = { day: number; tokens: number; level: number };

function buildActivity() {
  const today = Math.floor(Date.now() / DAY_MS);
  const todayWeekday = new Date(today * DAY_MS).getUTCDay();
  // Columns are weeks starting on Sunday; the last column ends today.
  const firstDay = today - todayWeekday - (WEEKS - 1) * 7;
  const total = WEEKS * 7;
  const cells: (Cell | null)[] = [];
  const values: number[] = [];

  for (let i = 0; i < total; i += 1) {
    const day = firstDay + i;

    if (day > today) {
      cells.push(null);
      continue;
    }

    const tokens = tokensFor(day, i, total);
    values.push(tokens);
    cells.push({ day, tokens, level: 0 });
  }

  const active = values.filter(Boolean).sort((a, b) => a - b);
  const q = (p: number) => active[Math.min(active.length - 1, Math.floor(p * active.length))];
  const steps = [q(0.25), q(0.5), q(0.8)];

  let streak = 0;
  let longestStreak = 0;
  const byWeekday = new Array(7).fill(0);

  cells.forEach((cell) => {
    if (!cell) {
      return;
    }

    cell.level = cell.tokens === 0 ? 0 : 1 + steps.filter((step) => cell.tokens > step).length;
    streak = cell.tokens ? streak + 1 : 0;
    longestStreak = Math.max(longestStreak, streak);
    byWeekday[new Date(cell.day * DAY_MS).getUTCDay()] += cell.tokens;
  });

  const months: { label: string; column: number }[] = [];
  for (let week = 0; week < WEEKS; week += 1) {
    const day = firstDay + week * 7;
    const date = new Date(day * DAY_MS);
    if (date.getUTCDate() <= 7 && week > 0) {
      months.push({ label: monthFormat.format(date), column: week + 1 });
    }
  }

  return {
    cells,
    months,
    totalTokens: values.reduce((sum, value) => sum + value, 0),
    longestStreak,
    busiestWeekday: WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))],
  };
}

export function TokenActivity() {
  const activity = useMemo(buildActivity, []);
  const [hovered, setHovered] = useState<Cell | null>(null);

  return (
    <div className="token-activity">
      <dl className="token-activity__stats">
        <div>
          <dt>Tokens, 6 months</dt>
          <dd>{formatTokens(activity.totalTokens)}</dd>
        </div>
        <div>
          <dt>Longest streak</dt>
          <dd>{activity.longestStreak} days</dd>
        </div>
        <div>
          <dt>Busiest day</dt>
          <dd>{activity.busiestWeekday}</dd>
        </div>
      </dl>

      <div className="token-activity__graph" onPointerLeave={() => setHovered(null)}>
        <div className="token-activity__months" aria-hidden="true">
          {activity.months.map((month) => (
            <span style={{ gridColumn: month.column }} key={`${month.label}-${month.column}`}>
              {month.label}
            </span>
          ))}
        </div>
        <div
          className="token-activity__grid"
          role="img"
          aria-label={`Claude token activity over the last ${WEEKS} weeks: ${formatTokens(activity.totalTokens)} tokens in total`}
        >
          {activity.cells.map((cell, index) =>
            cell ? (
              <span
                className="token-activity__cell"
                data-level={cell.level}
                style={{ "--i": index } as React.CSSProperties}
                onPointerEnter={() => setHovered(cell)}
                key={cell.day}
              />
            ) : (
              <span className="token-activity__cell token-activity__cell--future" key={`f${index}`} />
            ),
          )}
        </div>
      </div>

      <div className="token-activity__footer">
        <span className="token-activity__readout" aria-live="polite">
          {hovered
            ? `${dateFormat.format(new Date(hovered.day * DAY_MS))} · ${hovered.tokens ? `${formatTokens(hovered.tokens)} tokens` : "No activity"}`
            : `Last ${WEEKS} weeks`}
        </span>
        <span className="token-activity__legend" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map((level) => (
            <span className="token-activity__cell" data-level={level} key={level} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
