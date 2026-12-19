import PropTypes from "prop-types";
Study.propTypes = { repo: PropTypes.string.isRequired };
import { useEffect, useRef, useState } from "react";
import { Moon, Sun, Command, X, Download, ArrowUpRight } from "lucide-react";
const studies = {
  SynexaPro: {
    name: "Synexa Pro AI",
    title: "Running three specialist requests in parallel",
    context:
      "Synexa combines appointments, medication reminders and a specialist dashboard. For the consensus board, the challenge was keeping one slow response from holding up the others indefinitely.",
    steps: [
      [
        "Request",
        "A Spring Boot endpoint receives the case context from the Next.js interface.",
      ],
      [
        "Parallel calls",
        "Java 21 virtual threads dispatch cardiology, neurology and general practice requests concurrently. Each task returns a Future.",
      ],
      [
        "Timeouts",
        "The service waits up to 30 seconds for each future. A failed call returns an unavailable result so the other responses can still be collected.",
      ],
      [
        "Summary",
        "The service combines the returned assessments and urgency levels into a single response for the dashboard.",
      ],
    ],
    note: "A timeout on each future limits that wait. It does not guarantee a 30-second deadline for the whole request.",
  },
  "sovereign-ai-workbench": {
    name: "AEGIS",
    title: "Searching private documents offline",
    context:
      "A local workspace for generating, analyzing and summarizing Office documents. The retrieval pipeline keeps document content on the user’s machine.",
    steps: [
      [
        "Extract",
        "Document readers extract text from office files. Local OCR handles scanned images.",
      ],
      [
        "Encode",
        "The indexer splits text into passages and uses MiniLM to encode each passage as a 384-dimensional vector.",
      ],
      [
        "Retrieve",
        "FAISS compares a query vector against the stored vectors using squared Euclidean distance. Nearby passages supply context.",
      ],
      [
        "Respond",
        "A local model uses the retrieved context to answer questions. Users can compare two candidate responses.",
      ],
    ],
    note: "The flat FAISS index checks every vector. It offers exact nearest-neighbor search, with query work that grows with the document collection.",
  },
};
function Study({ repo }) {
  const [step, set] = useState(0);
  const s = studies[repo];
  return (
    <>
      <div className="label">{s.name}</div>
      <h2>{s.title}</h2>
      <p>{s.context}</p>
      <div className="flow">
        {s.steps.map(([n], i) => (
          <button key={n} aria-pressed={step === i} onClick={() => set(i)}>
            0{i + 1} / {n}
          </button>
        ))}
      </div>
      <div className="explain" key={step}>
        <h3>{s.steps[step][0]}</h3>
        <p>{s.steps[step][1]}</p>
        <small>Example · {repo === "SynexaPro"
          ? ["Sample case #42", "Three requests started", "Two responses received, one timed out", "Two assessments shown, one marked unavailable"][step]
          : ["Scan of a lease", "Indexed passage about renewal", "When does the lease renew?", "The lease renews on 1 July."][step]}</small>
      </div>
      <p>{s.note}</p>
      <a
        className="inlineLink"
        href={"https://github.com/harshitnarang21/" + repo}
      >
        Explore source <ArrowUpRight size={16} />
      </a>
    </>
  );
}
const destinations = {
  Home: "Home",
  "Coding activity and algorithms": "DSA",
  Projects: "Work",
  Skills: "About",
  Experience: "Journey",
  Contact: "Contact",
};
export default function Tools() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });
  const [view, open] = useState(""),
    [query, search] = useState("");
  const modal = useRef(null);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* session only */
    }
  }, [dark]);
  useEffect(() => {
    function shortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search("");
        open("Commands");
      }
    }
    function launch(e) {
      open(e.detail);
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("portfolio-open", launch);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("portfolio-open", launch);
    };
  }, []);
  useEffect(() => {
    if (view) {
      modal.current.showModal();
      modal.current.scrollTop = 0;
      modal.current.querySelector("input")?.focus();
    } else modal.current.close();
  }, [view]);
  const items = Object.keys(destinations)
    .concat(["Resume", "Synexa Pro AI", "AEGIS", "Switch theme"])
    .filter((n) => n.toLowerCase().includes(query.toLowerCase()));
  function execute(n) {
    if (!n) return;
    if (destinations[n]) {
      open("");
      location.hash = destinations[n];
      document.getElementById(destinations[n]).scrollIntoView();
      return;
    }
    if (n === "Switch theme") {
      setDark(!dark);
      open("");
      return;
    }
    open(Object.keys(studies).find((k) => studies[k].name === n) || n);
  }
  return (
    <>
      <div className="tools">
        <button
          title="Commands (Ctrl+K)"
          aria-label="Commands"
          onClick={() => {
            search("");
            open("Commands");
          }}
        >
          <Command size={18} />
        </button>
        <button
          aria-label={dark ? "Light mode" : "Dark mode"}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>
      <dialog
        ref={modal}
        aria-label={studies[view]?.name || view || "Portfolio"}
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.target === modal.current) open("");
        }}
      >
        <div className="sheet">
          <button className="close" aria-label="Close" onClick={() => open("")}>
            <X />
          </button>
          {view === "Commands" && (
            <>
              <input
                aria-label="Search commands"
                placeholder="Jump to a section or project…"
                value={query}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") execute(items[0]);
                }}
              />
              {items.map((n) => (
                <button className="command" key={n} onClick={() => execute(n)}>
                  {n} ↗
                </button>
              ))}
              {!items.length && <p>No matches</p>}
            </>
          )}
          {view === "Resume" && (
            <>
              <h3>Harshit Narang</h3>
              <a
                className="inlineLink"
                href="/Harshit_Narang_CV.pdf"
                download="Harshit_Narang_CV.pdf"
              >
                Download PDF <Download size={16} />
              </a>
              <object
                data="/Harshit_Narang_CV.pdf"
                type="application/pdf"
                aria-label="Résumé preview"
              >
                <p>Use Download PDF to view the full résumé on this device.</p>
              </object>
            </>
          )}
          {studies[view] && <Study key={view} repo={view} />}
        </div>
      </dialog>
    </>
  );
}
