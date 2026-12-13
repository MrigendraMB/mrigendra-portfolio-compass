// Original schematic illustrations for portfolio projects.
export function ProjectArt({ kind }: { kind: string }) {
  return (
    <div className="project-art" aria-hidden="true">
      {kind === "attention" ? (
        <svg viewBox="0 0 300 140">
          <path
            className="art-line"
            d="M0 35H300M0 70H300M0 105H300M50 0V140M100 0V140M150 0V140M200 0V140M250 0V140"
            opacity=".15"
          />
          <path
            className="art-accent"
            d="M111 22H94V40M189 22H206V40M94 100V118H111M189 118H206V100"
          />
          <ellipse className="art-line" cx="150" cy="60" rx="25" ry="32" />
          <path className="art-line" d="M108 119Q111 92 132 88M192 119Q189 92 168 88" />
          <path className="art-accent" d="M134 53L145 56L153 72L165 55M139 80L158 82" />
          <circle className="art-fill" cx="134" cy="53" r="2.5" />
          <circle className="art-fill" cx="165" cy="55" r="2.5" />
          <circle className="art-fill" cx="153" cy="72" r="2.5" />
          <text x="214" y="36">
            QWEN ~3.5B
          </text>
          <text x="214" y="51">
            GROUP CAPSTONE
          </text>
          <text x="12" y="128">
            COMPLETED / 01
          </text>
        </svg>
      ) : kind === "rag" ? (
        <svg viewBox="0 0 300 140">
          <rect className="art-line" x="22" y="26" width="54" height="82" rx="4" />
          <path className="art-line" d="M32 45H66M32 58H62M32 71H66M32 84H56" />
          <path className="art-accent" d="M76 67H114" />
          <rect className="art-accent" x="114" y="32" width="70" height="30" rx="4" />
          <rect className="art-line" x="114" y="76" width="70" height="30" rx="4" />
          <text x="125" y="50">
            BM25 + VEC
          </text>
          <text x="128" y="94">
            RERANKER
          </text>
          <path className="art-accent" d="M184 67H222" />
          <rect className="art-line" x="222" y="42" width="56" height="50" rx="4" />
          <text x="233" y="70">
            ANSWER
          </text>
          <text x="12" y="128">
            IN PROGRESS / 02
          </text>
        </svg>
      ) : kind === "portfolio" ? (
        <svg viewBox="0 0 300 140">
          <rect className="art-line" x="28" y="20" width="244" height="96" rx="5" />
          <path className="art-line" d="M28 40H272M145 40V116" />
          <circle className="art-fill" cx="40" cy="30" r="2.5" />
          <circle className="art-muted" cx="49" cy="30" r="2.5" />
          <rect className="art-accent" x="160" y="52" width="96" height="50" rx="4" />
          <path className="art-line" d="M44 56H122M44 70H110M44 88H126" />
          <text x="172" y="80">
            GEMINI + REDIS
          </text>
          <text x="12" y="132">
            ACTIVE / 03
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 300 140">
          <path
            className="art-line"
            d="M36 15V113H273M36 38H273M36 63H273M36 88H273"
            opacity=".4"
          />
          <rect className="art-line" x="58" y="76" width="26" height="37" rx="2" />
          <rect className="art-line" x="104" y="54" width="26" height="59" rx="2" />
          <rect className="art-accent" x="150" y="34" width="26" height="79" rx="2" />
          <rect className="art-line" x="196" y="64" width="26" height="49" rx="2" />
          <circle className="art-fill" cx="163" cy="34" r="3" />
          <text x="36" y="132">
            TABLEAU PUBLIC · DASHBOARDS
          </text>
          <text x="228" y="132">
            VIZ / 04
          </text>
        </svg>
      )}
    </div>
  );
}
