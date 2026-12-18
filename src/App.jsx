import { lazy, Suspense, useEffect, useState } from "react";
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
  MapPin,
  Mountain,
  AudioLines,
  ChartNoAxesCombined,
} from "lucide-react";
import { supabase } from "./supabase";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "./portfolio.css";

const Dashboard = lazy(() => import("./Pages/Dashboard"));
const github = "https://github.com/harshitnarang21";
const email = "harshitnarang07@yahoo.com";
const sections = ["Home", "Work", "About", "Journey"];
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
    "I’m exploring what happens behind the interface, from connecting an Express server to a language model to working with live market data in Python.",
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

function LocalTime() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="location">
      <MapPin size={16} /> India <span />{" "}
      {now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
      })}{" "}
      IST
    </div>
  );
}

function Header() {
  const [open, toggle] = useState(false);
  const [active, activate] = useState("Home");
  useEffect(() => {
    const root = document.querySelector(".site");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const targets = [...sections, "Contact"].map((id) =>
      document.getElementById(id),
    );
    let frame;
    function update() {
      frame = null;
      const y = Math.max(0, window.scrollY);
      root.classList.toggle("scrolled", y > 36);
      root.style.setProperty(
        "--shift",
        motion.matches ? "0px" : Math.min(y, innerHeight * 1.5) + "px",
      );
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
    update();
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    window.addEventListener("scroll", queue);
    window.addEventListener("resize", queue);
    window.addEventListener("keydown", close);
    motion.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("keydown", close);
      motion.removeEventListener("change", queue);
    };
  }, []);
  return (
    <header>
      <div
        className="wrap bar"
        onClick={(e) => {
          if (e.target.closest("a")) toggle(false);
        }}
      >
        <a href="#Home" className="brand" aria-label="Harshit Narang home">
          <img src="/peak.svg" alt="" />
          Harshit<span>.</span>
        </a>
        <nav id="navigation" className={open ? "expanded" : ""}>
          {sections.map((id) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              {id}
            </a>
          ))}
        </nav>
        <a className="talk" href="#Contact">
          Let’s talk <ArrowUpRight size={17} />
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
  return (
    <section id="Home">
      <div className="scene" aria-hidden="true" />
      <div className="wrap intro">
        <div className="label">Front-end developer</div>
        <h1>
          Harshit
          <br />
          Narang<span>.</span>
        </h1>
        <p>
          Second-year student at Bennett University.
          <br />I build web apps with React and TypeScript.
        </p>
        <div className="actions">
          <a className="primary" href="#Work">
            View my work <ArrowDown size={18} />
          </a>
          <a className="resume" href="/Harshit_Narang_CV.pdf" download>
            Download CV <Download size={17} />
          </a>
        </div>
      </div>
      <div className="wrap edge">
        <Socials />
        <a className="scroll" href="#Work">
          <i /> Scroll to explore
        </a>
        <LocalTime />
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
      <div className="label">01 / Projects</div>
      <h2>
        Selected work<span>.</span>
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
            <div className="label">02 / About</div>
            <h2>
              Hi, I’m Harshit<span>.</span>
            </h2>
            <p>
              I’m a second-year bachelor’s student at Bennett University in
              India, graduating in 2029. Front-end development is where I
              started, and it’s still the part I enjoy most.
            </p>
            <p>
              I like figuring out the details someone notices when they use an
              app. What should a student see while a chatbot is thinking? How
              does a resident know someone has picked up their report?
            </p>
            <h3>My toolkit</h3>
            <p>
              React, TypeScript, JavaScript, HTML, CSS, Node.js, Supabase,
              Firebase and Python
            </p>
          </div>
        </div>
      </section>
      <section id="Journey" className="wrap blockspace">
        <div className="label">03 / Experience</div>
        <h2>
          My journey<span>.</span>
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
        <div className="label">04 / Contact</div>
        <h2>
          Let’s talk<span>.</span>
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
