// Hand-drawn vectors. Colours are fixed so the drawings look the same in light and dark mode.
const C = { pine: '#0b4f4a', deep: '#083b38', foam: '#f3faf7', mint: '#a9dfcf', gold: '#ffb61e', coral: '#f0705f', blush: '#fbd3cc', line: '#c9e4db' }

const Shirt = ({ fill, trim }) => (
  <>
    <path d="M-20 0 L-48 16 L-37 42 L-26 36 L-26 88 Q0 94 26 88 L26 36 L37 42 L48 16 L20 0 Q0 15 -20 0Z" fill={fill} />
    <path d="M-20 0 Q0 15 20 0 L14 -2 Q0 8 -14 -2Z" fill={trim} />
    <path d="M0 11 V89" stroke={trim} strokeWidth="2.5" />
    {[28, 46, 64].map((y) => <circle key={y} cx="5" cy={y} r="2" fill={trim} />)}
  </>
)

const Peg = ({ x }) => <rect x={x - 3} y="-9" width="6" height="17" rx="2.5" fill={C.gold} />

/**
 * The login scene. The machine watches the form and covers its eyes for passwords.
 * mood: 'idle' | 'look' | 'hide' | 'busy'
 */
export function LaundryScene({ mood = 'idle' }) {
  return (
    <svg className={`scene ${mood}`} viewBox="0 0 520 560" role="img" aria-label="A smiling washing machine under a clothesline">
      <path d="M-20 58 Q260 124 540 58" fill="none" stroke={C.mint} strokeWidth="3" />
      <g transform="translate(108 82)"><g className="sway"><Shirt fill={C.coral} trim={C.blush} /><Peg x={-17} /><Peg x={17} /></g></g>
      <g transform="translate(258 91)">
        <g className="sway slow">
          <path d="M-38 0 H38 V84 H-38Z" fill={C.foam} />
          <path d="M-38 58 H38 V66 H-38Z M-38 71 H38 V75 H-38Z" fill={C.gold} />
          <Peg x={-32} /><Peg x={32} />
        </g>
      </g>
      <g transform="translate(394 83)">
        <g className="sway">
          {[-19, 15].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-10 0 H10 V44 Q10 50 16 54 L25 60 Q31 68 22 74 Q14 77 6 71 L-5 62 Q-10 57 -10 48Z" fill={C.mint} />
              <path d="M-10 0 H10 V11 H-10Z" fill={C.coral} />
              <Peg x={0} />
            </g>
          ))}
        </g>
      </g>

      <ellipse cx="262" cy="530" rx="212" ry="13" fill={C.deep} />

      <g className="machine">
        <rect x="142" y="514" width="34" height="14" rx="5" fill={C.deep} />
        <rect x="344" y="514" width="34" height="14" rx="5" fill={C.deep} />
        <rect x="120" y="226" width="280" height="292" rx="34" fill={C.foam} />
        <path d="M120 306 H400" stroke={C.line} strokeWidth="3" />
        <rect x="142" y="252" width="46" height="26" rx="8" fill={C.line} />
        <circle cx="362" cy="265" r="17" fill={C.gold} />
        <path className="knob" d="M362 265 V252" stroke={C.pine} strokeWidth="4" strokeLinecap="round" />
        {[232, 288].map((x) => (
          <g key={x}>
            <circle cx={x} cy="266" r="17" fill="#fff" stroke={C.pine} strokeWidth="3" />
            <circle className="pupil" cx={x} cy="266" r="7.5" fill={C.pine} />
            <g className="lid">
              <circle cx={x} cy="266" r="20" fill={C.foam} />
              <path d={`M${x - 14} 266 q14 11 28 0`} fill="none" stroke={C.pine} strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        ))}
        <circle cx="206" cy="292" r="8" fill={C.blush} /><circle cx="314" cy="292" r="8" fill={C.blush} />

        <circle cx="260" cy="410" r="86" fill={C.gold} />
        <circle cx="260" cy="410" r="68" fill={C.pine} />
        <clipPath id="door"><circle cx="260" cy="410" r="66" /></clipPath>
        <g clipPath="url(#door)">
          <g className="drum">
            <path d="M212 384 q26 -32 52 -6 t46 8 q-6 34 -42 27 t-56 -29Z" fill={C.coral} />
            <path d="M226 432 q24 -19 46 2 t42 -6 q-10 38 -48 36 t-40 -32Z" fill={C.foam} />
            <circle cx="290" cy="368" r="14" fill={C.gold} />
          </g>
          <path className="water" d="M150 424 q18 -12 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 V490 H150Z" fill={C.mint} opacity=".62" />
        </g>
        <path d="M216 376 Q228 354 250 350" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
      </g>

      <g>
        <path d="M414 458 H500 L491 520 Q490 526 484 526 H430 Q424 526 423 520Z" fill={C.gold} />
        <path d="M410 452 H504 V466 H410Z" fill="#e39a06" />
        <path d="M426 452 q4 -28 26 -22 q12 -18 28 0 q16 4 12 22Z" fill={C.blush} />
        {[440, 457, 474].map((x) => <path key={x} d={`M${x} 478 V512`} stroke="#e39a06" strokeWidth="5" strokeLinecap="round" />)}
      </g>
      {[[92, 470, 15], [66, 420, 9], [104, 384, 6], [438, 392, 10], [466, 346, 6]].map(([cx, cy, r], i) => (
        <circle key={cx} className="bubble-float" style={{ animationDelay: `${i * -1.1}s` }} cx={cx} cy={cy} r={r} fill={C.mint} opacity=".5" />
      ))}
    </svg>
  )
}

function Fold() {
  return (
    <>
      <rect x="22" y="76" width="96" height="24" rx="10" fill={C.pine} />
      <rect x="28" y="53" width="84" height="23" rx="10" fill={C.coral} />
      <rect x="25" y="30" width="90" height="23" rx="10" fill={C.gold} />
      <path d="M58 30 q12 12 24 0" fill={C.foam} />
      <path d="M36 88 H84 M42 65 H76" stroke={C.foam} strokeWidth="3.5" strokeLinecap="round" opacity=".7" />
    </>
  )
}

function Iron() {
  return (
    <>
      <path d="M16 88 Q20 50 66 46 H102 Q114 46 116 58 L122 88Z" fill={C.coral} />
      <path d="M12 88 H124 Q127 100 118 100 H20 Q11 99 12 88Z" fill={C.pine} />
      <path d="M58 48 Q60 24 82 24 H102 Q114 24 112 48" fill="none" stroke={C.pine} strokeWidth="10" strokeLinecap="round" />
      <circle cx="90" cy="68" r="8" fill={C.gold} />
      {[30, 42].map((x) => <path key={x} className="steam" d={`M${x} 42 q-6 -8 0 -15 t0 -15`} fill="none" stroke={C.pine} strokeWidth="3.5" strokeLinecap="round" opacity=".45" />)}
    </>
  )
}

function Hanger() {
  return (
    <>
      <path d="M70 26 V20 q0 -5 5 -7 q5 -3 2 -7 q-5 -5 -11 0" fill="none" stroke={C.pine} strokeWidth="4" strokeLinecap="round" />
      <path d="M70 26 L32 46 L40 106 Q70 113 100 106 L108 46Z" fill={C.pine} />
      <path d="M70 26 L54 35 L70 72 L86 35Z" fill={C.foam} />
      <path d="M70 40 L64 47 L70 74 L76 47Z" fill={C.coral} />
      <path d="M54 35 L70 76 L50 62Z M86 35 L70 76 L90 62Z" fill={C.deep} />
      <circle cx="70" cy="88" r="3" fill={C.gold} />
      <path d="M116 18 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill={C.gold} />
    </>
  )
}

function Basket() {
  return (
    <>
      <path d="M34 52 q6 -30 32 -22 q16 -16 30 4 q14 4 10 18Z" fill={C.coral} />
      <path d="M22 54 H118 L108 102 Q107 108 100 108 H40 Q33 108 32 102Z" fill={C.gold} />
      <rect x="16" y="48" width="108" height="14" rx="6" fill={C.pine} />
      {[50, 70, 90].map((x) => <path key={x} d={`M${x} 74 V96`} stroke="#d98f00" strokeWidth="6" strokeLinecap="round" />)}
    </>
  )
}

/** Picture for a service, chosen by its name. Anything unknown gets the basket. */
export function ServiceArt({ name = '' }) {
  const Drawing = /fold/i.test(name) ? Fold : /iron/i.test(name) ? Iron : /dry/i.test(name) ? Hanger : Basket
  return <svg className="service-art" viewBox="0 0 140 116" aria-hidden="true"><Drawing /></svg>
}

export const serviceTint = (name = '') =>
  (/fold/i.test(name) ? 'mint' : /iron/i.test(name) ? 'gold' : /dry/i.test(name) ? 'blush' : 'mint')

export const Logo = () => (
  <svg className="logo" viewBox="0 0 40 46" aria-hidden="true">
    <rect width="40" height="46" rx="10" fill={C.gold} />
    <circle cx="12" cy="10" r="2.8" fill={C.pine} /><circle cx="28" cy="10" r="2.8" fill={C.pine} />
    <circle cx="20" cy="28" r="13" fill={C.pine} />
    <path d="M10 29 q5 -5 10 0 t10 0 a10 10 0 0 1 -20 0Z" fill={C.mint} />
  </svg>
)
