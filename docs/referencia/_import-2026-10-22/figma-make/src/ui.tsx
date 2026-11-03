import {
  useEffect,
  useRef,
  type ReactNode,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
} from "react"

export function Icon({
  name = "file",
  size = 18,
}: {
  name?: string
  size?: number
}) {
  const paths: Record<string, ReactNode> = {
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    arrow: <path d="m12 5-7 7 7 7M5 12h14" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    search: (
      <>
        <circle cx="10" cy="10" r="6.5" />
        <path d="m15 15 5 5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h3" />
      </>
    ),
    bell: (
      <>
        <path d="M5 16h14l-2-4V9a5 5 0 0 0-10 0v3zM10 20h4" />
      </>
    ),
    file: (
      <>
        <path d="M14 3H5v18h14V8zM14 3v6h5M8 13h8m-8 4h6" />
      </>
    ),
    edit: (
      <>
        <path d="m4 16 12-12 4 4L8 20H4zM14 6l4 4" />
      </>
    ),
    print: (
      <>
        <path d="M7 8V3h10v5M7 16H3V9h18v7h-4M7 13h10v8H7z" />
      </>
    ),
    photo: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8" cy="8" r="1.5" />
        <path d="m3 17 6-6 4 4 3-3 5 5" />
      </>
    ),
    folder: <path d="M3 7V4h7l2 3h9v13H3z" />,
    phone: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="3" />
        <path d="M10 18h4" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    more: (
      <>
        <circle cx="12" cy="5" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="12" cy="19" r="1" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-3a8 8 0 0 1 16 0v3" />
      </>
    ),
    chat: <path d="M3 3h18v14H8l-5 4z" />,
    refresh: (
      <path d="M20 9a8 8 0 0 0-14-4L3 8m0-5v5h5M4 15a8 8 0 0 0 14 4l3-3m0 5v-5h-5" />
    ),
    tooth: (
      <path d="M5 3c-4 3 0 18 3 18 2 0 1-8 4-8s2 8 4 8c3 0 7-15 3-18-3-2-5 1-7 1S8 1 5 3z" />
    ),
    shield: (
      <>
        <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6v6l4 2" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.file}
    </svg>
  )
}
export function Button({
  children,
  icon,
  variant = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: string
  variant?: string
}) {
  return (
    <button type="button" className={`btn ${variant}`} {...props}>
      {icon && <Icon name={icon} />} {children}
    </button>
  )
}
export function Field({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}
export function Select({
  label,
  options,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  options: string[]
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select {...props}>
        {options.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Textarea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="field full">
      <span>{label}</span>
      <textarea rows={4} {...props} />
    </label>
  )
}
export function Modal({
  title,
  children,
  close,
  wide = false,
  footer,
}: {
  title: string
  children: ReactNode
  close: () => void
  wide?: boolean
  footer?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "wide" : ""}`}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="modal-head">
        <h2>{title}</h2>
        <Button
          aria-label="Fechar"
          icon="close"
          variant="icon"
          onClick={close}
        />
      </div>
      <div className="modal-content">{children}</div>
      {footer && <div className="modal-foot">{footer}</div>}
    </dialog>
  )
}
export function Empty({
  title,
  description,
  icon = "file",
  compact = false,
}: {
  title: string
  description?: string
  icon?: string
  compact?: boolean
}) {
  return (
    <div className={`empty ${compact ? "compact" : ""}`}>
      <div className="empty-art">
        <svg viewBox="0 0 110 100" aria-hidden="true">
          <circle cx="53" cy="47" r="38" fill="var(--blue-soft)" />
          <circle cx="95" cy="26" r="3" fill="var(--blue-light)" />
          <path
            d="M10 70h6m-3-3v6M87 7h6m-3-3v6"
            stroke="var(--blue-light)"
            strokeWidth="2"
          />
          <rect
            x="28"
            y="16"
            width="47"
            height="62"
            rx="5"
            fill="white"
            stroke="var(--blue-light)"
          />
          <path
            d="M36 29h27m-27 9h22m-22 9h27m-27 9h14"
            stroke="var(--blue-light)"
            strokeWidth="2"
          />
          <circle
            cx="71"
            cy="67"
            r="17"
            fill="white"
            stroke="var(--blue)"
            strokeWidth="2"
          />
          <path
            d="m83 80 12 12M64 68l5 5 9-11"
            stroke="var(--blue)"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <span className="art-symbol">
          <Icon name={icon} />
        </span>
      </div>
      <div>
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
    </div>
  )
}
export function Table({
  headers,
  rows,
  dark = false,
}: {
  headers: string[]
  rows: ReactNode[][]
  dark?: boolean
}) {
  return (
    <div className="table-scroll">
      <table className={dark ? "dark" : ""}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length} className="no-data">
                Dados não encontrados.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
