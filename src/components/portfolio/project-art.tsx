// Original schematic illustrations: no stock imagery or invented product screenshots.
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
          <text x="218" y="36">
            FACE DETECTED
          </text>
          <text x="218" y="51">
            LANDMARKS: 468
          </text>
          <text x="12" y="128">
            VISION / 01
          </text>
        </svg>
      ) : kind === "attendance" ? (
        <svg viewBox="0 0 300 140">
          <rect className="art-line" x="35" y="15" width="230" height="112" rx="5" />
          <path className="art-line" d="M35 37H265M153 37V127" />
          <circle className="art-fill" cx="47" cy="26" r="2" />
          <circle className="art-muted" cx="55" cy="26" r="2" />
          <rect className="art-accent" x="54" y="51" width="77" height="60" rx="3" />
          <circle className="art-line" cx="93" cy="72" r="12" />
          <path
            className="art-line"
            d="M73 101Q77 85 93 85Q109 85 113 101M172 55H244M172 68H218M172 86H236M172 99H218"
          />
          <path className="art-accent" d="M226 111L231 116L241 106" />
          <text x="172" y="119">
            VERIFIED
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 300 140">
          <path
            className="art-line"
            d="M36 15V113H273M36 38H273M36 63H273M36 88H273"
            opacity=".4"
          />
          <path
            className="art-accent"
            d="M45 101L73 83L97 89L124 64L151 70L174 42L197 51L228 26L259 18"
          />
          <path
            className="art-line"
            d="M45 103L73 90L97 76L124 72L151 56L174 52L197 37L228 30L259 17"
            strokeDasharray="3 5"
          />
          {[45, 73, 97, 124, 151, 174, 197, 228, 259].map((x, i) => (
            <circle
              key={x}
              className="art-fill"
              cx={x}
              cy={[101, 83, 89, 64, 70, 42, 51, 26, 18][i]}
              r="2.5"
            />
          ))}
          <text x="36" y="132">
            TRAIN / EVALUATE / ITERATE
          </text>
          <text x="240" y="132">
            ML / 03
          </text>
        </svg>
      )}
    </div>
  );
}
