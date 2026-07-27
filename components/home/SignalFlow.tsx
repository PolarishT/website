export function SignalFlow() {
  return (
    <svg
      data-testid="signal-flow"
      aria-hidden="true"
      focusable="false"
      className="signal-flow"
      viewBox="0 0 520 320"
      preserveAspectRatio="xMidYMid meet"
    >
      <path
        id="signal-flow-route"
        className="signal-flow__route"
        d="M42 238 C130 42 242 265 326 116 S438 92 484 190"
      />
      <path
        className="signal-flow__route signal-flow__route--secondary"
        d="M42 255 C170 280 206 62 326 134 S438 278 484 74"
      />
      {[
        [42, 238],
        [326, 116],
        [484, 190],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle className="signal-flow__node" cx={cx} cy={cy} r="12" />
          <circle className="signal-flow__node-core" cx={cx} cy={cy} r="4" />
        </g>
      ))}
      <circle className="signal-flow__packet" r="5">
        <animateMotion dur="5.5s" repeatCount="indefinite">
          <mpath href="#signal-flow-route" />
        </animateMotion>
      </circle>
    </svg>
  );
}
