import { lazy, Suspense, useEffect, useState, useRef } from "react";
import { BrowserRouter, Route, Routes, useParams } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Github,
  Linkedin,
  Instagram,
  Download,
  Menu,
  X,
  Pause,
  Play,
  MoveHorizontal,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Mountain,
  AudioLines,
  ChartNoAxesCombined,
} from "lucide-react";
import { animateKnot } from "./knot";
import { supabase } from "./supabase";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./portfolio.css";

const Dashboard = lazy(() => import("./Pages/Dashboard"));
const github = "https://github.com/harshitnarang21";
const email = "harshitnarang07@yahoo.com";
const sections = ["Home", "DSA", "Work", "About", "Journey"];
const projects = [
  [
    "MindCare",
    "A student wellness chatbot that connects a React interface to the Groq API through an Express server.",
    "React / Express / Groq",
    "mindcare-mental-health-chatbot",
    AudioLines,
  ],
  [
    "Sudarshan",
    "A digital model of village infrastructure where residents can report problems and administrators can track repairs.",
    "TypeScript / Database design",
    "Village-Infra",
    Mountain,
  ],
  [
    "Crypto Price Tracker",
    "A Python tool for following live prices, charting portfolio performance and experimenting with price predictions.",
    "Python / CoinGecko / scikit-learn",
    "Crypto-Price-Tracker",
    ChartNoAxesCombined,
  ],
];
const timeline = [
  [
    "Year 02",
    "Bennett University",
    "I’m working through data structures and algorithms, with an eye on software engineering internships at product companies.",
  ],
  [
    "Aug 2025",
    "Software development intern · Aethertech",
    "I worked on web apps for business teams, connected external APIs and tracked down bugs reported by users. I also helped new interns get started through code reviews.",
  ],
  [
    "Year 01",
    "My first portfolio",
    "I started my bachelor’s degree in 2025 and built the first version of this site. That year I worked on projects ranging from a banking system to a platform for reporting village infrastructure issues.",
  ],
];
function Socials() {
  return (
    <div className="socials">
      <a href={github} aria-label="GitHub">
        <Github />
      </a>
      <a
        href="https://www.linkedin.com/in/narangharshit/"
        aria-label="LinkedIn"
      >
        <Linkedin />
      </a>
      <a
        href="https://www.instagram.com/narangharshit_/"
        aria-label="Instagram"
      >
        <Instagram />
      </a>
    </div>
  );
}

function Header() {
  const [open, toggle] = useState(false);
  const [active, activate] = useState("Home");
  useEffect(() => {
    const root = document.querySelector(".site");
    const targets = [...sections, "Contact"].map((id) =>
      document.getElementById(id),
    );
    let frame;
    function update() {
      frame = null;
      const y = Math.max(0, window.scrollY);
      root.classList.toggle("scrolled", y > 36);

      activate(
        targets
          .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.4)
          .pop()?.id,
      );
    }
    function queue() {
      frame ??= requestAnimationFrame(update);
    }
    function close(e) {
      if (e.key === "Escape") toggle(false);
    }
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("seen");
            reveal.unobserve(entry.target);
          }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll("h2, .lab, .project, .split, article, .mail")
      .forEach((el) => {
        el.classList.add("reveal");
        reveal.observe(el);
      });
    update();
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    window.addEventListener("scroll", queue);
    window.addEventListener("resize", queue);
    window.addEventListener("keydown", close);
    return () => {
      reveal.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <header>
      <div className="meter" />
      <div
        className="wrap bar"
        onClick={(e) => {
          if (e.target.closest("a")) toggle(false);
        }}
      >
        <a href="#Home" className="brand" aria-label="Harshit Narang home">
          <img src="/hn.svg" alt="" />
        </a>
        <nav id="navigation" className={open ? "expanded" : ""}>
          {sections.map((id) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              {id === "Work" ? "Projects" : id}
            </a>
          ))}
        </nav>
        <a className="talk" href="#Contact">
          Get in touch <ArrowUpRight size={17} />
        </a>
        <button
          className="menu"
          aria-label="Toggle navigation"
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function Hero() {
  const canvas = useRef(null);
  const hit = useRef(null);
  const paused = useRef(false);
  const [off, setOff] = useState(false);
  useEffect(() => animateKnot(canvas.current, hit.current, paused), []);
  function motion() {
    const site = hit.current.closest(".site");
    paused.current = !paused.current;
    site.classList.toggle("paused", paused.current);
    document.documentElement.classList.toggle("noMotion", paused.current);
    setOff(paused.current);
    site.dispatchEvent(new Event("motionchange"));
  }
  return (
    <>
      <div className="paper" aria-hidden="true" />
      <div className="sculpture" aria-hidden="true">
        <canvas ref={canvas} />
        <svg
          viewBox="-160 -160 320 320"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          {Array.from({ length: 220 }, (_, i) => {
            const t = (i * Math.PI) / 110,
              r = 80 + 37 * Math.cos(3 * t);
            return (
              <circle
                key={i}
                cx={r * Math.cos(2 * t)}
                cy={r * Math.sin(2 * t)}
                r="30"
              />
            );
          })}
        </svg>
      </div>
      <section id="Home" className="wrap">
        <div className="intro">
          <div className="label">
            <i /> Software developer
          </div>
          <h1>
            <span>Harshit</span>{" "}
            <span>
              Narang<b>.</b>
            </span>
          </h1>
          <p>
            Second-year student at Bennett University focused on{" "}
            <strong>data structures &amp; algorithms.</strong>
          </p>
          <div className="actions">
            <a className="primary" href="#Work">
              View projects <ArrowDown size={18} />
            </a>
            <a className="resume" href="/Harshit_Narang_CV.pdf" download>
              Resume <Download size={17} />
            </a>
          </div>
        </div>
        <div
          className="diagram"
          ref={hit}
          tabIndex={0}
          role="group"
          aria-label="Trefoil knot. Drag or use left and right arrow keys to rotate."
        >
          <div className="plot" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <div className="orbit" />
          </div>
          <div className="caption">
            <span>Fig. 01 &nbsp;/&nbsp; Trefoil knot</span>
            <span>
              <MoveHorizontal size={16} /> Drag to rotate
            </span>
          </div>
        </div>
        <div className="edge">
          <Socials />
          <a className="scroll" href="#DSA">
            <ArrowDown size={16} /> Scroll down
          </a>
          <button
            type="button"
            className="motion"
            onClick={motion}
            aria-pressed={off}
          >
            {off ? <Play size={14} /> : <Pause size={14} />}{" "}
            {off ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      </section>
    </>
  );
}

const numbers = [2, 6, 9, 15, 21, 28, 34, 47, 52, 66, 78, 91, 97];
function trace(target) {
  const frames = [];
  let lo = 0,
    hi = numbers.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    frames.push({ lo, hi, mid });
    if (numbers[mid] === target) break;
    if (numbers[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return frames;
}

function Practice() {
  const [target, choose] = useState(78);
  const [step, change] = useState(0);
  const frames = trace(target);
  const { lo, hi, mid } = frames[step];
  const value = numbers[mid];
  const found = value === target;
  return (
    <section id="DSA" className="wrap blockspace">
      <div className="label">01 / Problem solving</div>
      <h2>
        DSA practice<b>.</b>
      </h2>
      <div className="lab">
        <div>
          <h3>Binary search</h3>
          <p>
            How many comparisons does it take to find a number in a sorted
            array? Pick a target and watch the search range shrink by half each
            time.
          </p>
          <a className="inlineLink" href={github + "/dsa-progress"}>
            My DSA tracker <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="demo">
          <div className="control">
            <label>
              Target{" "}
              <select
                value={target}
                onChange={(e) => {
                  choose(Number(e.target.value));
                  change(0);
                }}
              >
                {numbers.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <span>O(log n)</span>
          </div>
          <div className="bars" aria-hidden="true">
            {numbers.map((n, i) => (
              <div
                key={n}
                className={i === mid ? "mid" : i < lo || i > hi ? "out" : ""}
              >
                <i style={{ height: 24 + n + "px" }} />
                {n}
              </div>
            ))}
          </div>
          <div aria-live="polite" className="reading">
            Step {step + 1} &nbsp;·&nbsp;{" "}
            {found
              ? "Found " + target + " at index " + mid + "."
              : value < target
                ? value + " < " + target + ". Search the right half."
                : value + " > " + target + ". Search the left half."}
          </div>
          <div className="buttons">
            <button disabled={!step} onClick={() => change(step - 1)}>
              <ChevronLeft size={16} /> Back
            </button>
            <button
              className="primary"
              onClick={() => change(found ? 0 : step + 1)}
            >
              {found ? (
                <>
                  Reset <RotateCcw size={15} />
                </>
              ) : (
                <>
                  Next step <ChevronRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function useTable(table) {
  const [rows, setRows] = useState(supabase ? null : []);
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase
      .from(table)
      .select("*")
      .order("id")
      .then(({ data }) => {
        if (alive) setRows(data || []);
      });
    return () => {
      alive = false;
    };
  }, [table]);
  return rows;
}

function Work() {
  const extra = useTable("projects");
  return (
    <section id="Work" className="wrap blockspace">
      <div className="label">02 / Projects</div>
      <h2>
        Selected work<b>.</b>
      </h2>
      {projects.map(([name, description, tools, repo, Icon]) => (
        <a className="project" key={repo} href={github + "/" + repo}>
          <div className="symbol">
            <Icon size={38} strokeWidth={1.4} />
          </div>
          <div>
            <h3>{name}</h3>
            <p>{description}</p>
          </div>
          <small>{tools}</small>
          <ArrowUpRight className="diagonal" />
        </a>
      ))}
      <div id="Portofolio">
        {!!extra?.length && (
          <details>
            <summary>Project archive ({extra.length})</summary>
            {extra.map((p) => (
              <a className="row" href={"/project/" + p.id} key={p.id}>
                {p.Title}
                <ArrowUpRight />
              </a>
            ))}
          </details>
        )}
        <a className="inlineLink" href={github + "?tab=repositories"}>
          All repositories on GitHub <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}

function Story() {
  const certificates = useTable("certificates");
  return (
    <>
      <section id="About">
        <div className="wrap blockspace split">
          <div className="portrait">
            <img
              src="/portfolio_pfp.jpeg"
              alt="Harshit Narang in profile"
              loading="lazy"
            />
          </div>
          <div>
            <div className="label">03 / About</div>
            <h2>
              Hi, I’m Harshit<b>.</b>
            </h2>
            <p>
              I’m in my second year at Bennett University in India, graduating
              in 2029. I’m looking for a software engineering internship at a
              product company where I can work on features people use every day.
            </p>
            <p>
              Right now I’m practicing DSA. I like starting with the simplest
              solution, then asking what happens when the input gets a thousand
              times bigger. I’m learning to explain where the extra time goes
              and when it’s worth using more memory.
            </p>
            <h3>My toolkit</h3>
            <p>
              Python, TypeScript, JavaScript, React, Node.js, Supabase and
              Firebase
            </p>
          </div>
        </div>
      </section>
      <section id="Journey" className="wrap blockspace">
        <div className="label">04 / Experience</div>
        <h2>
          My journey<b>.</b>
        </h2>
        {timeline.map(([date, title, story]) => (
          <article key={date}>
            <small>{date}</small>
            <div>
              <h3>{title}</h3>
              <p>{story}</p>
            </div>
          </article>
        ))}
        {!!certificates?.length && (
          <details>
            <summary>Certificates ({certificates.length})</summary>
            <div className="gallery">
              {certificates.map((c) => (
                <a href={c.Img} key={c.id}>
                  <img
                    loading="lazy"
                    src={c.Img}
                    alt={c.Title || "View certificate " + c.id}
                  />
                </a>
              ))}
            </div>
          </details>
        )}
      </section>
    </>
  );
}

function Contact() {
  const [status, setStatus] = useState("");
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("Sending…");
    try {
      const { error } = await supabase
        .from("contact_messages")
        .insert(Object.fromEntries(new FormData(form)));
      if (error) throw error;
      form.reset();
      setStatus("Thanks, your message was sent.");
    } catch {
      setStatus("Couldn’t send your message. Please use the email link above.");
    }
  }
  return (
    <footer id="Contact">
      <div className="wrap">
        <div className="label">05 / Contact</div>
        <h2>
          Let’s talk<b>.</b>
        </h2>
        <a className="mail" href={"mailto:" + email}>
          {email} <ArrowUpRight />
        </a>
        {supabase && (
          <details>
            <summary>Send a message</summary>
            <form onSubmit={send}>
              <input
                name="name"
                aria-label="Your name"
                placeholder="Your name"
                required
              />
              <input
                name="email"
                type="email"
                aria-label="Your email"
                placeholder="Your email"
                required
              />
              <textarea
                name="message"
                aria-label="Message"
                placeholder="Message"
                required
              />
              <button className="primary" disabled={status === "Sending…"}>
                Send message <ArrowUpRight />
              </button>
              <div role="status">{status}</div>
            </form>
          </details>
        )}
        <div className="bottom">
          <Socials />© {new Date().getFullYear()} Harshit Narang
          <a href="#Home">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}

function Detail() {
  const { id } = useParams();
  const rows = useTable("projects");
  const project = rows?.find((p) => String(p.id) === id);
  return (
    <div className="wrap blockspace detail">
      <a href="/#Work">← Selected work</a>
      {!rows ? (
        <p>Loading…</p>
      ) : !project ? (
        <h2>Project unavailable</h2>
      ) : (
        <>
          <h2>{project.Title}</h2>
          <p>{project.Description}</p>
          <p>{project.TechStack?.join(" / ")}</p>
          {project.Features?.map((feature) => (
            <p key={feature}>{feature}</p>
          ))}
          {project.Img && <img src={project.Img} alt={project.Title} />}
          {project.Link && (
            <a className="inlineLink" href={project.Link}>
              Live site ↗
            </a>
          )}
          {project.Github && (
            <a className="inlineLink" href={project.Github}>
              GitHub ↗
            </a>
          )}
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route
            path="/"
            element={
              <div className="site">
                <Header />
                <main>
                  <Hero />
                  <div aria-hidden="true" className="tape">
                    <div>
                      {[
                        "Arrays",
                        "Binary search",
                        "Stacks",
                        "Recursion",
                        "Trees",
                        "Graphs",
                        "Sorting",
                        "Arrays",
                        "Binary search",
                        "Stacks",
                        "Recursion",
                        "Trees",
                        "Graphs",
                        "Sorting",
                      ].map((name, i) => (
                        <span key={i}>{name}</span>
                      ))}
                    </div>
                  </div>
                  <Practice />
                  <Work />
                  <Story />
                </main>
                <Contact />
              </div>
            }
          />
          <Route path="/project/:id" element={<Detail />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="*"
            element={
              <div className="wrap blockspace">
                <h2>Page not found</h2>
                <a href="/">← Back home</a>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
