import { useState } from "react"
import { Button, Select } from "./ui"

export const upper = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
]
export const lower = [
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
]
function Tooth({ number, view }: {
  number: number
  view: number
}) {
  const n = number % 10
  const molar = n >= 6
  const width = molar ? 30 : n >= 4 ? 23 : 18
  return (
    <svg
      viewBox="0 0 40 66"
      className={`tooth view-${view}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`enamel${number}${view}`}>
          <stop stopColor="#d9e0df" />
          <stop offset=".45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d0ce" />
        </linearGradient>
        <linearGradient id={`root${number}${view}`}>
          <stop stopColor="#d8b58c" />
          <stop offset=".5" stopColor="#f6dfbc" />
          <stop offset="1" stopColor="#bf986d" />
        </linearGradient>
      </defs>
      {view === 1 ? (
        <>
          <ellipse
            cx="20"
            cy="32"
            rx={width / 2}
            ry={molar ? 15 : 11}
            fill={`url(#enamel${number}${view})`}
            stroke="#b5bfbd"
          />
          <path
            d={
              molar
                ? "M10 25q10 9 20 0M10 39q10-9 20 0M20 20q-5 12 0 24"
                : "M12 33q8-6 16 0M20 24v15"
            }
            stroke="#b2bcb8"
            fill="none"
          />
        </>
      ) : (
        <g transform={view === 2 ? "rotate(180 20 33)" : ""}>
          <path
            d={
              molar
                ? "M7 39C8 29 6 9 12 3L18 29 22 4Q26 1 26 8L28 29 32 6Q36 26 32 40Z"
                : n >= 4
                  ? "M11 39Q12 16 17 3L21 24 25 4Q30 18 28 40Z"
                  : "M13 39Q16 15 20 2Q25 14 26 39Z"
            }
            fill={`url(#root${number}${view})`}
            stroke="#c4a783"
          />
          <path
            d={`M${20 - width / 2} 38Q20 32 ${20 + width / 2} 38L${20 + width / 2} 53Q${20 + width / 3} 62 20 57Q${20 - width / 3} 62 ${20 - width / 2} 53Z`}
            fill={`url(#enamel${number}${view})`}
            stroke="#bbc4c1"
          />
          <path d="M17 39v12m6-12v12" stroke="#dbe0dc" />
        </g>
      )}
    </svg>
  )
}
export default function Odontogram({
  selected,
  onSelect,
}: {
  selected: number[]
  onSelect: (n: number) => void
}) {
  const [mixed, setMixed] = useState(false)
  return (
    <section className="card odontogram">
      <div className="odonto-controls">
        <Select
          label="Dentição"
          options={["Permanente", "Decídua"]}
          onChange={(e) => setMixed(e.target.value === "Decídua")}
        />
        <Button
          icon="tooth"
          variant={mixed ? "soft" : ""}
          onClick={() => setMixed(!mixed)}
        >
          Dentição mista
        </Button>
      </div>
      {[upper, lower].map((arch, a) => (
        <div className="arch" key={a}>
          {[0, 1, 2].map((view) => (
            <div className="tooth-row" key={view}>
              <span className="view-label">
                {
                  (a
                    ? ["Lingual", "Oclusal", "Vestibular"]
                    : ["Vestibular", "Oclusal", "Palatina"])[view]
                }
              </span>
              {arch.map((n, i) => {
                const num = mixed && n % 10 <= 5 ? n + 40 : n
                return (
                  <button
                    key={n}
                    className={`tooth-button ${
                      selected.includes(num) ? "selected" : ""
                    } ${i === 8 ? "midline" : ""}`}
                    aria-label={`Dente ${num}, vista ${view + 1}`}
                    aria-pressed={selected.includes(num)}
                    onClick={() => onSelect(num)}
                  >
                    <Tooth number={num} view={view} />
                    {view === 2 && <span>{num}</span>}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      ))}
      <div className="legend">
        <span>
          <i className="red" />A realizar
        </span>
        <span>
          <i className="green" />
          Executado
        </span>
        <span>
          <i className="blue" />
          Existente
        </span>
      </div>
      {selected.length > 0 && (
        <p className="selection">Dentes selecionados: {selected.join(", ")}</p>
      )}
    </section>
  )
}
