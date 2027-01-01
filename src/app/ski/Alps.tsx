export default function Alps({ score }: { score: number }) {
  const trail = [
    [12, 234],
    [77, 223],
    [128, 191],
    [200, 206],
    [257, 168],
    [310, 159],
    [346, 118],
    [399, 106],
    [425, 54],
  ]
  const k = Math.min(7, Math.floor(score / 10))
  const pos = trail[k].map(
    (v, i) => v + (trail[k + 1][i] - v) * (score / 10 - k),
  )
  return (
    <svg viewBox="0 0 500 260" aria-hidden="true" width="100%">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#5bb7d9" />
          <stop offset=".72" stopColor="#ffddae" />
        </linearGradient>
        <linearGradient id="ice" x2=".4" y2="1">
          <stop stopColor="#548cbb" />
          <stop offset="1" stopColor="#1e4d76" />
        </linearGradient>
        <g id="fir">
          <path d="M0 0l-8 23 4-1-9 18 7-3-12 22 16-3v8h4v-8l16 3-12-22 7 3-9-18 4 1Z" />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h500v260H0z" />
      <circle cx="307" cy="77" r="52" fill="#fff2b7" />
      <path
        fill="#fff"
        opacity=".6"
        d="M0 82h200l-94-6-21-6-85 4zM285 52h120l-63-5zM30 112h280l-119-8-50 5z"
      />
      <path
        fill="#84adc4"
        d="M0 96l60-32 80 60 44-36 20 8 49-31 72 63 175-54v186H0z"
      />
      <path
        fill="#ffeedd"
        d="M152 114l32-26 20 8 49-31 38 34-34-16 7 17-20-13-40 19-18-8z"
      />
      <path
        fill="url(#ice)"
        d="M0 147l122-51 91 61 75-57 21 12 58-52 14 12 44-35 32 40 12-4 31 35v152H0z"
      />
      <path
        fill="#fff7ed"
        d="M197 181l91-81 21 12 58-52 14 12 44-35-14 41-18 18 4-19-54 51 8-23-46 32-19-19z"
      />
      <path
        fill="#b4d2ea"
        d="M425 37l32 40 12-4 31 35v36l-29-51-11 5-20-31 9 32-27-25-23 39zM286 118l-16 42 42-27zM57 124l65-28 57 38-55-19-4 11-7-14z"
      />
      <path fill="#6899c2" d="M0 121l173 71 92-37 44 10 95-63 96 58v100H0z" />
      <path fill="#28587c" d="M0 144q185 115 500-21v137H0z" />
      {Array.from({ length: 49 }, (_, i) => (
        <use
          key={i}
          href="#fir"
          fill="#28587c"
          transform={
            'translate(' +
            i * 10 +
            ' ' +
            (140 + 55 * Math.sin(i / 14) - i / 2) +
            ') scale(' +
            (0.23 + (i % 4) / 14) +
            ')'
          }
        />
      ))}
      <path fill="#e4f5fc" d="M0 179Q152 263 500 145v115H0z" />
      <path fill="#b8def2" d="M0 240q128-50 214-10t286-45v75H0z" />
      <path fill="#fff" d="M0 250Q145 221 269 238T500 199v61H0z" />
      {[459, 478, 499, 21, 2].map((x, i) => (
        <use
          key={x}
          fill="#143954"
          href="#fir"
          transform={
            'translate(' +
            x +
            ' ' +
            (i % 2 ? 117 : 155) +
            ') scale(' +
            (i % 2 ? 1.7 : 1.2) +
            ')'
          }
        />
      ))}
      <g stroke="#183650" strokeWidth="3" fill="none">
        <path d="M0 4Q110 52 245 73" />
        <path d="M83 28l30 10m-14-5v18l-10 12" />
        <rect x="53" y="61" width="74" height="62" rx="19" fill="#ff6642" />
        <path fill="#163655" d="M56 97l2-16q1-9 9-10h46q8 1 9 10l2 16z" />
        <path stroke="#91deed" d="M65 91l6-14m5 14 6-14m16 14 6-14" />
        <path stroke="#ff8362" d="M90 71v27" />
        <path stroke="#fff" d="M59 107h62" />
      </g>
      <polyline
        fill="none"
        points={trail.join(' ')}
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="3 5"
      />
      <polyline
        fill="none"
        points={[...trail.slice(0, k + 1), pos].join(' ')}
        stroke="#ff643d"
        strokeWidth="4"
      />
      {trail.map(([x, y], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="4"
          stroke="white"
          strokeWidth="2"
          fill={i * 10 <= score ? '#ff643d' : '#153557'}
        />
      ))}
      <circle
        cx={pos[0]}
        cy={pos[1]}
        r="8"
        stroke="white"
        strokeWidth="3"
        fill="#fb5f35"
      />
      <path stroke="#173451" strokeWidth="2" d="M425 52V12" />
      <path fill="#ff542f" d="M426 12l30 9-30 9z" />
    </svg>
  )
}
