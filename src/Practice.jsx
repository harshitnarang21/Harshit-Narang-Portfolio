import snapshot from "./activity-snapshot.json";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
Heat.propTypes = { days: PropTypes.object, git: PropTypes.bool };
Graph.propTypes = {
  frame: PropTypes.shape({
    msg: PropTypes.string,
    focus: PropTypes.number,
    arr: PropTypes.array,
  }).isRequired,
  mode: PropTypes.number.isRequired,
};
const github = "https://github.com/harshitnarang21";
function Heat({ days, git = false }) {
  if (!days) return null;
  const today = Math.floor(Date.now() / 86400000);
  return (
    <div
      className="heat"
      aria-label={git ? "GitHub contribution levels" : "LeetCode submissions"}
    >
      {Array.from({ length: 182 }, (_, i) => {
        const k = (today - 181 + i) * 86400,
          v = days[k] || 0;
        return (
          <i
            key={k}
            title={
              new Date(k * 1000).toISOString().slice(0, 10) +
              " · " +
              (git ? "Contribution level " + v + "/4" : v + " submissions")
            }
            style={{ opacity: v ? 0.32 + 0.17 * Math.min(v, 4) : 0.1 }}
          />
        );
      })}
    </div>
  );
}
function Activity() {
  const [data, set] = useState({});
  useEffect(() => {
    if (location.protocol === "file:") return;
    const c = new AbortController();
    const refresh = () =>
      fetch("/api/activity", { signal: c.signal })
        .then((r) => r.json())
        .then(set)
        .catch(() => {});
    refresh();
    const timer = setInterval(refresh, 1800000);
    return () => {
      c.abort();
      clearInterval(timer);
    };
  }, []);
  const { at } = data;
  const git = data.git || snapshot.git;
  const lc = data.lc || snapshot.lc;
  const days = data.days || snapshot.days;
  const [e, m, h] = lc?.counts || [26, 21, 15];
  const date = at
    ? "Fetched " +
      new Date(at).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
  return (
    <div className="activity">
      <div>
        <a href="https://leetcode.com/u/harshitnarang21/">
          LeetCode <ArrowUpRight />
        </a>
        <h3>{e + m + h} problems solved</h3>
        <p>
          {e} Easy · {m} Medium · {h} Hard
        </p>
        <Heat days={lc?.days} />
        <small>
          {data.lc
            ? date + " · 26 weeks of submissions"
            : "Saved figures · Dec 2026"}
        </small>
        {lc && (
          <p>
            Streak: {lc.streak} days{" "}
            {lc.rating ? " · Rating: " + lc.rating : ""}
          </p>
        )}
      </div>
      <div>
        <a href={github}>
          GitHub <ArrowUpRight />
        </a>
        <h3>{git?.total ?? 23} public repositories</h3>
        <p>
          {(
            git?.languages || [
              ["TypeScript", 7],
              ["Python", 5],
              ["JavaScript", 3],
            ]
          )
            .map(([l, n]) => l + " " + n)
            .join(" · ")}
        </p>
        <Heat days={days} git />
        <small>
          {data.git ? date : "Saved figures · Dec 2026"}
          {data.days ? " · 26 weeks of contributions" : " · Saved calendar · Dec 2026"}
        </small>
        {git && (
          <details>
            <summary>Recent pushes</summary>
            {git.latest.map(([repo, d]) => (
              <a key={repo} href={github + "/" + repo}>
                {repo} · {d.slice(0, 10)}
              </a>
            ))}
          </details>
        )}
      </div>
    </div>
  );
}
const modes = [
  [
    "Binary search",
    "O(log n)",
    "Compare the target with the middle value and discard half the search range.",
    `while (lo <= hi) {
  int m = lo + (hi-lo)/2;
  if (a[m] == target) return m;
  if (a[m] < target) lo = m+1;
  else hi = m-1;
}`,
  ],
  [
    "Merge sort",
    "O(n log n)",
    "Divide the array into sorted runs, then merge neighboring runs.",
    `if (r-l <= 1) return;
int m = (l+r)/2;
sortRange(l,m);
sortRange(m,r);
mergeRuns(l,m,r);`,
  ],
  [
    "Quick sort",
    "O(n log n) average",
    "Partition around the last value. Each partition puts its pivot in the correct position.",
    `int p = l;
for (int j=l; j<r; ++j)
  if (a[j]<a[r]) swap(a[p++],a[j]);
swap(a[p],a[r]);
quick(l,p-1); quick(p+1,r);`,
  ],
  [
    "Breadth-first search",
    "O(V + E)",
    "Visit each layer of the graph using a queue, starting at A.",
    `q.push(0); seen[0]=true;
while (!q.empty()) {
  int u=q.front(); q.pop();
  for (int v:adj[u]) if (!seen[v])
    seen[v]=true, q.push(v);
}`,
  ],
  [
    "Depth-first search",
    "O(V + E)",
    "Explore each branch before returning to the last fork.",
    `void dfs(int u) {
  seen[u]=true;
  for (int v:adj[u])
    if (!seen[v]) dfs(v);
}`,
  ],
  [
    "Dijkstra",
    "O(V² + E)",
    "Settle the nearest unvisited node, then update distances from A using edge weights.",
    `dist[0]=0;
int u=nearestUnvisited();
done[u]=true;
for (auto [v,w]:adj[u])
  dist[v]=min(dist[v],dist[u]+w);`,
  ],
  [
    "Binary search tree",
    "O(height)",
    "Search from the root. Smaller keys go left, larger keys go right.",
    `while (node) {
  if (key==node->value) return node;
  if (key<node->value) node=node->left;
  else node=node->right;
}`,
  ],
  [
    "Dynamic programming",
    "O(n)",
    "Build Fibonacci numbers from left to right, reusing the last two results.",
    `dp[0]=0; dp[1]=1;
for (int i=2;i<n;++i)
  dp[i]=dp[i-1]+dp[i-2];`,
  ],
];
const sorted = [4, 9, 17, 26, 34, 43, 55, 67, 78, 84, 95];
const tree = [43, 17, 78, 9, 34, 55, 95];
const edges = [
  [0, 1, 4],
  [0, 2, 1],
  [1, 2, 2],
  [1, 3, 1],
  [2, 4, 5],
  [3, 5, 3],
  [4, 5, 1],
];
const letters = "ABCDEF";
function trace(mode, target) {
  const frames = [];
  const a = [67, 17, 84, 9, 55, 95, 34, 4, 78, 26, 43];
  const add = (arr, focus, msg, line, lo = 0, hi = arr.length - 1) =>
    frames.push({ arr: [...arr], focus, msg, line, lo, hi });
  if (mode === 0) {
    let l = 0,
      r = sorted.length - 1;
    while (l <= r) {
      const i = (l + r) >> 1,
        v = sorted[i],
        found = v === target;
      add(
        sorted,
        i,
        found
          ? "Found " + target + " at index " + i
          : v < target
            ? v + " < " + target + " · Keep right"
            : v + " > " + target + " · Keep left",
        found ? 2 : v < target ? 3 : 4,
        l,
        r,
      );
      if (found) break;
      if (v < target) l = i + 1;
      else r = i - 1;
    }
  } else if (mode < 3) {
    add(a, -1, "Unsorted input", 0);
    function merge(l, r) {
      if (r - l < 2) return;
      const m = (l + r) >> 1;
      add(a, m, "Split at index " + m, 1, l, r - 1);
      merge(l, m);
      merge(m, r);
      let i = l,
        j = m;
      const b = [];
      while (i < m || j < r)
        b.push(j === r || (i < m && a[i] <= a[j]) ? a[i++] : a[j++]);
      a.splice(l, b.length, ...b);
      add(a, l, "Merged " + b.length + " values", 4, l, r - 1);
    }
    function quick(l, r) {
      if (l >= r) return;
      let p = l;
      add(a, r, "Pivot " + a[r], 0, l, r);
      for (let j = l; j < r; j++)
        if (a[j] < a[r]) {
          [a[p], a[j]] = [a[j], a[p]];
          add(a, p, "Move " + a[p] + " before pivot " + a[r], 2, l, r);
          p++;
        }
      [a[p], a[r]] = [a[r], a[p]];
      add(a, p, "Placed " + a[p] + " at index " + p, 3, l, r);
      quick(l, p - 1);
      quick(p + 1, r);
    }
    if (mode === 1) merge(0, a.length);
    else quick(0, a.length - 1);
    add(a, -1, "Sorted in ascending order", -1);
  } else if (mode <= 5) {
    const seen = new Set(),
      order = [],
      q = [0],
      d = [0, Infinity, Infinity, Infinity, Infinity, Infinity];
    const adj = Array.from(letters, (_, u) =>
      edges
        .filter(([x, y]) => x === u || y === u)
        .map(([x, y, w]) => [x === u ? y : x, w]),
    );
    function visit(u) {
      seen.add(u);
      order.push(letters[u]);
      add(
        [...letters].map((_, i) => Number(seen.has(i))),
        u,
        order.join(" → "),
        mode === 3 ? 2 : 1,
      );
      for (const [v] of adj[u])
        if (!seen.has(v) && !q.includes(v)) {
          if (mode === 3) q.push(v);
          else visit(v);
        }
    }
    if (mode === 5) {
      while (seen.size < 6) {
        const u = d.reduce(
          (best, val, i) =>
            !seen.has(i) && val < (d[best] ?? Infinity) ? i : best,
          -1,
        );
        seen.add(u);
        add(d, u, "Settle " + letters[u] + " at " + d[u], 2);
        for (const [v, w] of adj[u])
          if (d[u] + w < d[v]) {
            d[v] = d[u] + w;
            add(d, v, "Distance to " + letters[v] + " is now " + d[v], 4);
          }
      }
    } else while (q.length) visit(q.shift());
  } else if (mode === 6) {
    let i = 0;
    while (i < tree.length) {
      const v = tree[i];
      add(
        tree,
        i,
        v === target
          ? "Found " + v
          : v > target
            ? "Go left from " + v
            : "Go right from " + v,
        v === target ? 1 : v > target ? 2 : 3,
      );
      if (v === target) break;
      i = i * 2 + (v > target ? 1 : 2);
    }
  } else {
    const dp = [0, 1, ...Array(9).fill(null)];
    add(dp, 1, "Base cases: 0 and 1", 0);
    for (let i = 2; i < dp.length; i++) {
      dp[i] = dp[i - 1] + dp[i - 2];
      add(dp, i, dp[i - 2] + " + " + dp[i - 1] + " = " + dp[i], 2);
    }
  }
  return frames;
}
function Graph({ frame, mode }) {
  const bst = mode === 6;
  const pts = bst
    ? [
        [180, 24],
        [92, 95],
        [268, 95],
        [42, 170],
        [136, 170],
        [224, 170],
        [318, 170],
      ]
    : [
        [30, 95],
        [125, 30],
        [125, 160],
        [235, 30],
        [235, 160],
        [330, 95],
      ];
  return (
    <svg viewBox="0 0 360 200" className="graph" aria-label={frame.msg}>
      {(bst ? tree.slice(1).map((_, i) => [i >> 1, i + 1]) : edges).map(
        ([x, y, w]) => (
          <g key={x + "-" + y}>
            <line
              x1={pts[x][0]}
              y1={pts[x][1]}
              x2={pts[y][0]}
              y2={pts[y][1]}
              stroke="#8ba59f"
            />
            {mode === 5 && (
              <text
                x={(pts[x][0] + pts[y][0]) / 2 + 8}
                y={(pts[x][1] + pts[y][1]) / 2 - 5}
                fill="#ffdbab"
              >
                {w}
              </text>
            )}
          </g>
        ),
      )}
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r="21"
            fill={
              frame.focus === i
                ? "#f3d9ac"
                : !bst && (mode === 5 ? isFinite(frame.arr[i]) : frame.arr[i])
                  ? "#96c4b5"
                  : "#536d68"
            }
          />
          <text
            textAnchor="middle"
            x={x}
            y={y + 5}
            fill={
              frame.focus === i ||
              (!bst && (mode === 5 ? isFinite(frame.arr[i]) : frame.arr[i]))
                ? "#101514"
                : "white"
            }
          >
            {bst
              ? tree[i]
              : letters[i] +
                (mode === 5
                  ? ":" + (isFinite(frame.arr[i]) ? frame.arr[i] : "∞")
                  : "")}
          </text>
        </g>
      ))}
    </svg>
  );
}
export default function Practice() {
  const [mode, select] = useState(0),
    [step, go] = useState(0),
    [play, run] = useState(false),
    [speed, pace] = useState(850),
    [target, choose] = useState(78);
  const [, cost, info, code] = modes[mode],
    frames = trace(mode, target),
    frame = frames[step],
    last = step === frames.length - 1;
  useEffect(() => {
    if (!play) return;
    if (last) {
      run(false);
      return;
    }
    const timer = setTimeout(() => go(step + 1), speed);
    return () => clearTimeout(timer);
  }, [step, play, last, speed]);
  function jump(i) {
    run(false);
    go(i);
  }
  return (
    <section id="DSA" className="wrap blockspace">
      <div className="label">01 / Problem solving</div>
      <h2>
        Code in motion<b>.</b>
      </h2>
      <Activity />
      <div className="lab">
        <div>
          <h3>Algorithm playground</h3>
          <select
            aria-label="Algorithm"
            className="mode"
            value={mode}
            onChange={(e) => {
              select(+e.target.value);
              choose(78);
              jump(0);
            }}
          >
            {modes.map(([n], i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
          <p>{info}</p>
          <pre aria-label="C++ excerpt">
            {code.split("\n").map((s, i) => (
              <span className={i === frame.line ? "lit" : ""} key={i}>
                {s}
              </span>
            ))}
          </pre>
          <a className="inlineLink" href={github + "/dsa-progress"}>
            My DSA tracker <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="demo">
          <div className="control">
            <span>{cost}</span>
            {(mode === 0 || mode === 6) && (
              <label>
                Target{" "}
                <select
                  value={target}
                  onChange={(e) => {
                    choose(+e.target.value);
                    jump(0);
                  }}
                >
                  {(mode === 6 ? tree : sorted).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {mode >= 3 && mode <= 6 ? (
            <Graph frame={frame} mode={mode} />
          ) : (
            <div className="bars">
              {frame.arr.map((v, i) => (
                <div
                  key={i}
                  className={
                    i === frame.focus
                      ? "mid"
                      : i < frame.lo || i > frame.hi
                        ? "out"
                        : ""
                  }
                >
                  <i style={{ height: 20 + v + "px" }} />
                  {v ?? "·"}
                </div>
              ))}
            </div>
          )}
          <div className="reading" aria-live="polite">
            {step + 1}/{frames.length} · {frame.msg}
          </div>
          <div className="buttons">
            <button disabled={!step} onClick={() => jump(step - 1)}>
              Back
            </button>
            <button
              className="primary"
              disabled={frames.length === 1}
              onClick={() => {
                if (last) go(0);
                run(!play);
              }}
            >
              {play ? "Pause" : last ? "Replay" : "Play"}
            </button>
            <button onClick={() => jump(last ? 0 : step + 1)}>
              {last ? "Reset" : "Next"}
            </button>
            <select
              aria-label="Speed"
              value={speed}
              onChange={(e) => pace(+e.target.value)}
            >
              <option value="1700">0.5×</option>
              <option value="850">1×</option>
              <option value="425">2×</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
