import styles from "./Player.module.css";

// Keep both measurements visible even on a school device without WebGL.
export default function InspectionDiagram() {
  return (
    <figure className={styles.measurements} aria-label="Inspection measurements">
      <svg
        viewBox="0 0 304 228"
        role="img"
        aria-label="Top view. The taut string spans the U-shaped opening. Maximum perimeter 110 inches."
      >
        <text x="16" y="25" fontWeight="700">
          Top view · R101 and R104
        </text>
        <path
          d="M76 47H108V145H196V47H228V175H76Z"
          fill="var(--border)"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M73 44H231V178H73Z" fill="none" stroke="var(--primary)" strokeWidth="3" />
        <path d="M152 44V68" stroke="var(--primary)" strokeWidth="2" />
        <circle cx="152" cy="44" r="4" fill="var(--primary)" />
        <g textAnchor="middle">
          <text x="152" y="85" fill="var(--primary)" fontWeight="600">
            Taut string
          </text>
          <text x="152" y="108">
            Intake
          </text>
          <text x="152" y="126">
            opening
          </text>
          <text x="152" y="207" fontWeight="600">
            110 in maximum perimeter
          </text>
        </g>
      </svg>
      <svg
        viewBox="0 0 304 228"
        role="img"
        aria-label="Side view. Backed bumper padding must start at or below 2.5 inches and reach at least 5.75 inches above the floor."
      >
        <text x="16" y="25" fontWeight="700">
          Side view · R405
        </text>
        <path d="M16 178H288" stroke="currentColor" strokeWidth="2" />
        <circle cx="221" cy="146" r="31" fill="var(--canvas)" stroke="currentColor" strokeWidth="3" />

        <path d="M166 85H269V112H166Z" stroke="currentColor" strokeWidth="2" fill="var(--border)" />
        <path
          d="M201 92H241V111L235 149Q221 171 207 149L201 111Z"
          stroke="currentColor"
          fill="var(--band)"
          strokeWidth="2"
        />
        <circle cx="221" cy="146" r="10" fill="var(--canvas)" stroke="currentColor" strokeWidth="2" />
        <circle cx="221" cy="146" r="5" />
        <circle cx="210" cy="101" r="3" />
        <circle cx="232" cy="101" r="3" />
        <rect
          x="157"
          y="50"
          width="12"
          height="87"
          stroke="currentColor"
          strokeWidth="2"
          fill="var(--border)"
        />
        <rect
          x="94"
          y="50"
          width="63"
          height="87"
          rx="4"
          stroke="currentColor"
          strokeWidth="2"
          fill="var(--band)"
        />
        <rect x="95" y="63" width="61" height="65" fill="var(--selected)" />
        <path d="M24 63H157M24 128H157" stroke="var(--primary)" strokeWidth="2" />
        <path
          d="M76 64V127M71 70L76 64L81 70M71 121L76 127L81 121"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2"
        />
        <g fill="var(--primary)" fontWeight="600">
          <text x="18" y="56">
            5.75 in
          </text>
          <text x="18" y="147">
            2.5 in
          </text>
          <text x="125" y="90" textAnchor="middle">
            Full
          </text>
          <text x="125" y="108" textAnchor="middle">
            zone
          </text>
        </g>
        <path d="M204 47H182L163 67" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <circle cx="163" cy="67" r="3" />
        <text x="208" y="52">
          Backing
        </text>
        <text x="152" y="207" textAnchor="middle" fontWeight="600">
          Floor
        </text>
      </svg>
    </figure>
  );
}
