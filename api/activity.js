const handle = "harshitnarang21";
async function json(url, opts) {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw Error("unavailable");
  return res.json();
}
async function leetcode() {
  const { data } = await json("https://leetcode.com/graphql/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com/u/" + handle + "/",
    },
    body: JSON.stringify({
      query:
        '{matchedUser(username:"harshitnarang21"){ submitStatsGlobal {acSubmissionNum {difficulty count}} userCalendar {submissionCalendar streak}} userContestRanking(username:"harshitnarang21"){rating}}',
    }),
  });
  const u = data.matchedUser;
  const counts = ["Easy", "Medium", "Hard"].map(
    (d) =>
      u.submitStatsGlobal.acSubmissionNum.find((s) => s.difficulty === d).count,
  );
  return {
    counts,
    days: JSON.parse(u.userCalendar.submissionCalendar),
    streak: u.userCalendar.streak,
    rating: Math.round(data.userContestRanking?.rating) || null,
  };
}
async function github() {
  const repos = await json(
    "https://api.github.com/users/" +
      handle +
      "/repos?per_page=100&sort=pushed",
  );
  const languages = {};
  for (const r of repos)
    if (r.language) languages[r.language] = (languages[r.language] || 0) + 1;
  return {
    total: repos.length,
    languages: Object.entries(languages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3),
    latest: repos.slice(0, 3).map((r) => [r.name, r.pushed_at]),
  };
}
async function contributions() {
  const html = await (
    await fetch("https://github.com/users/" + handle + "/contributions", {
      signal: AbortSignal.timeout(5000),
    })
  ).text();
  const days = {};
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)[1],
      level = tag.match(/data-level="(\d)"/);
    if (level) days[Date.parse(date) / 1000] = Number(level[1]);
  }
  return Object.keys(days).length ? days : null;
}
export default async function handler(req, res) {
  const [git, lc, days] = await Promise.allSettled([
    github(),
    leetcode(),
    contributions(),
  ]);
  res.setHeader(
    "Cache-Control",
    "public, max-age=300, s-maxage=1800, stale-while-revalidate=3600",
  );
  res
    .status(200)
    .json({ git: git.value, lc: lc.value, days: days.value, at: Date.now() });
}
