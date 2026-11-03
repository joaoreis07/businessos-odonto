import { useEffect, useState, type ReactNode } from "react"
import {
  Button,
  Empty,
  Field,
  Icon,
  Modal,
  Select,
  Table,
  Textarea,
} from "./ui"
import Odontogram from "./Odontogram"

const tabs = [
  "Visão Geral",
  "Orçamentos",
  "Financeiro",
  "Fotos",
  "Plano e Ficha Clínica",
  "Fichas de Especialidades",
  "Odontograma",
  "Anamnese",
  "Documentos",
  "Exames",
  "Recibos",
  "Agendamentos",
]
const money = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const today = () => new Date().toISOString().slice(0, 10)
type Entry = {
  name: string
  text?: string
  date: string
  url?: string
  folder?: string
}
type Budget = {
  name: string
  value: number
  status: string
}
type Finance = {
  name: string
  value: number
  paid: boolean
  count: number
}
type Registration = {
  nickname: string
  birth: string
  gender: string
  cpf: string
  rg: string
  civil: string
  education: string
  source: string
}
const schedules = [
  ["28/09/2026", "17:00 às 17:30", "4-Atendido", "EVERSON JUNIOR", ""],
  ["21/09/2026", "14:00 às 14:30", "4-Atendido", "EVERSON JUNIOR", ""],
  ["12/05/2026", "14:00 às 15:00", "Agendado", "VITOR BAGGIO", ""],
  ["11/02/2026", "10:30 às 11:30", "Excluído", "VITOR BAGGIO", ""],
  ["10/02/2026", "10:30 às 11:00", "Agendado", "VITOR BAGGIO", ""],
  ["26/11/2025", "16:00 às 17:00", "1-Confirmado", "VITOR BAGGIO", ""],
  [
    "10/09/2025",
    "15:30 às 16:00",
    "Agendado",
    "VITOR BAGGIO",
    "ACOMPANHAMENTO",
  ],
  ["10/09/2025", "14:30 às 15:00", "4-Atendido", "EVERSON JUNIOR", ""],
]
function App() {
  const [patient, setPatient] = useState(
    new URLSearchParams(location.search).get("paciente") === "ana"
      ? "ana"
      : "rosangela",
  )
  return (
    <PatientApp key={patient} patient={patient} changePatient={setPatient} />
  )
}
function PatientApp({
  patient,
  changePatient,
}: {
  patient: string
  changePatient: (s: string) => void
}) {
  const ana = patient === "ana"
  const [name, setName] = useState(
    ana ? "ANA MARIA SILVA ROCHA" : "ROSANGELA BARBOSA OLIVEIRA DE LIMA",
  )
  const [phone, setPhone] = useState(ana ? "" : "+55 (43) 99678-9952")
  const [email, setEmail] = useState("")
  const [observation, setObservation] = useState("")
  const [tab, setTab] = useState(0)
  const [modal, setModal] = useState("")
  const [notice, setNotice] = useState("")
  const [section, setSection] = useState("Cadastro")
  const [registration, setRegistration] = useState<Registration>({
    nickname: "", birth: ana ? "" : "1980-10-09", gender: "Feminino",
    cpf: ana ? "" : "060.687.939-07", rg: "", civil: "Solteiro(a)",
    education: "Selecione...", source: "Selecione...",
  })
  const [notes, setNotes] = useState<Entry[]>([])
  const [files, setFiles] = useState<Record<string, Entry[]>>({
    Fotos: [],
    Documentos: [],
    Exames: [],
    Fichas: [],
    Clínica: [],
    Anamnese: [],
    Recibos: [],
  })
  const [folders, setFolders] = useState<string[]>([])
  const [folder, setFolder] = useState("Todas as Fotos")
  const [budgets, setBudgets] = useState<Budget[]>(
    ana ? [] : [{ name: "OUTROS", value: 250, status: "Aprovado" }],
  )
  const [finances, setFinances] = useState<Finance[]>(
    ana
      ? []
      : [
          {
            name: "Lançamento de Tratamento",
            value: 250,
            paid: true,
            count: 1,
          },
        ],
  )
  const [menu, setMenu] = useState<number | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [procedures, setProcedures] = useState<Entry[]>(
    ana
      ? [
          {
            name: "4300 - Prótese Total",
            text: "Arcada Superior",
            date: "05/05/2025",
          },
          {
            name: "PROTOCOLO ALL ON FOUR",
            text: "Arcada Inferior",
            date: "05/05/2025",
          },
        ]
      : [],
  )
  const [page, setPage] = useState(1)
  const [installments, setInstallments] = useState(
    ana
      ? Array.from({ length: 14 }, (_, i) => ({
          n: i + 11,
          date: `${2026 + Math.floor((i + 2) / 12)}-${String(((i + 2) % 12) + 1).padStart(2, "0")}-10`,
          paid: i < 7,
          value: 475,
          form: "Boleto",
        }))
      : [{ n: 1, date: "2026-09-17", paid: true, value: 250, form: "Pix" }],
  )
  const [activeInstallment, setActiveInstallment] = useState(0)
  const [returnAlert, setReturnAlert] = useState("")
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(""), 5000)
    return () => clearTimeout(t)
  }, [notice])
  function addFile(kind: string, entry: Entry) {
    setFiles((p) => ({ ...p, [kind]: [...p[kind], entry] }))
  }
  function saved() {
    setModal("")
    setNotice("Alteração aplicada somente nesta sessão de demonstração.")
  }
  function toggleTooth(n: number) {
    setSelected((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]))
  }
  const dataRows =
    section === "Cadastro"
      ? [
          [
            "Data de Nascimento",
            registration.birth ? registration.birth.split("-").reverse().join("/") : "—",
            registration.birth === "1980-10-09" ? "45 anos" : "",
          ],
          ["CPF", registration.cpf || "—"],
          ["RG", registration.rg || "—"],
          ["Email", email || "—"],
          ["Telefone", phone || "Não informado"],
          ["Como conheceu?", registration.source === "Selecione..." ? "—" : registration.source],
          ["Plano", "—"],
          ["Nº Plano", "—"],
          ["Cadastrado em", ana ? "—" : "24/08/2026"],
          ["Observações", observation || "—"],
        ]
      : section === "Contato"
        ? [
            ["Telefone", phone || "Não informado"],
            ["Email", email || "—"],
          ]
        : [
            ["Plano", "—"],
            ["Nº Plano", "—"],
            ["Observações", observation || "—"],
          ]
  function openFile(kind: string) {
    const input = document.createElement("input")
    input.type = "file"
    input.accept =
      kind === "Fotos"
        ? "image/jpeg,image/png,image/webp"
        : ".pdf,.png,.jpg,.jpeg,.webp"
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      if (file.size > 10 * 1024 * 1024) {
        setNotice("Selecione um arquivo de até 10 MB.")
        return
      }
      const valid =
        kind === "Fotos"
          ? ["image/jpeg", "image/png", "image/webp"]
          : ["application/pdf", "image/jpeg", "image/png", "image/webp"]
      if (!valid.includes(file.type)) {
        setNotice("Formato inválido. Utilize PDF ou imagem compatível.")
        return
      }
      addFile(kind, {
        name: file.name,
        date: today(),
        url: URL.createObjectURL(file),
        folder,
      })
      setNotice(
        "Arquivo disponível apenas para pré-visualização local; não enviado a servidor.",
      )
    }
    input.click()
  }
  function downloadCSV() {
    const rows = ana ? schedules : []
    const blob = new Blob(
      [
        "\ufeff" +
          [
            ["Data", "Horário", "Status", "Profissional", "Procedimentos"],
            ...rows,
          ]
            .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";"))
            .join("\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "agendamentos-demonstracao.csv"
    a.click()
    URL.revokeObjectURL(url)
  }
  const toolbar = (title: string, actions?: ReactNode) => (
    <div className="toolbar">
      <h2>{title}</h2>
      <div className="actions">{actions}</div>
    </div>
  )
  const entryTable = (kind: string) => (
    <Table
      headers={["Opções", "Data", "Nome", "Obs", "Assinatura"]}
      rows={files[kind].map((f, i) => [
        <div className="actions">
          {f.url && (
            <Button
              icon="search"
              aria-label="Abrir arquivo"
              onClick={() => window.open(f.url, "_blank", "noopener")}
            />
          )}
          <Button
            icon="close"
            aria-label="Remover"
            onClick={() => {
              setModal(`remove:${kind}:${i}`)
            }}
          />
        </div>,
        f.date,
        f.name,
        f.text || "—",
        "Não assinado",
      ])}
    />
  )
  return (
    <div className="app">
      <header className="global-header">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="tooth" size={24} />
          </span>
          Business<span>OS</span>
          <small>ODONTO</small>
        </div>
        <div className="header-divider" />
        <span className="header-context">Prontuário do paciente</span>
        <div className="header-spacer" />
        <span className="demo-tag">
          <span />
          Ambiente de demonstração
        </span>
        <Button
          icon="bell"
          variant="header-icon"
          aria-label="Notificações"
          onClick={() => setNotice("Não há notificações nesta demonstração.")}
        />
        <span className="user-avatar">JG</span>
        <div className="user-name">
          João Gabriel<small>Auxiliar técnico</small>
        </div>
      </header>
      <div className="breadcrumb">
        <Icon name="user" size={14} />
        <span>Pacientes</span>
        <Icon name="chevron" size={12} />
        <span>Prontuário</span>
        <Icon name="chevron" size={12} />
        <strong>{name.split(" ").slice(0, 2).join(" ")}</strong>
        <span className="breadcrumb-right">
          <Icon name="shield" size={14} /> Dados de demonstração · alterações
          não persistentes
        </span>
      </div>
      <section className="patient-header">
        <div className="patient-avatar">{ana ? "AR" : "RL"}</div>
        <div className="patient-info">
          <div className="patient-label">PRONTUÁRIO DO PACIENTE</div>
          <h1>{name}</h1>
          <div className="patient-details">
            <span>
              <Icon name="phone" size={15} />
              {phone || "Telefone não informado"}
            </span>
            <span className="status">
              <i />
              Ativo
            </span>
          </div>
        </div>
        <div className="patient-actions">
          <Button icon="edit" onClick={() => setModal("patient")}>
            Editar cadastro
          </Button>
          <Button
            icon="print"
            aria-label="Imprimir prontuário"
            onClick={() => window.print()}
          />
          <Button
            icon="more"
            aria-label="Opções do paciente"
            onClick={() => setModal("context")}
          />
        </div>
      </section>
      <nav className="tabs" aria-label="Abas do prontuário">
        {tabs.map((t, i) => (
          <button
            key={t}
            className={tab === i ? "active" : ""}
            aria-current={tab === i ? "page" : undefined}
            onClick={() => {
              setTab(i)
              setMenu(null)
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      <main>
        {tab === 0 && (
          <>
            <div className="page-heading">
              <div>
                <h2>Visão Geral</h2>
                <p>As principais informações do paciente, em um só lugar.</p>
              </div>
              <span className="subtle-label">
                <Icon name="clock" size={14} /> Contexto do paciente
              </span>
            </div>
            <div className="overview-grid">
              <section className="card patient-card">
                <div className="card-title">
                  <span className="title-icon">
                    <Icon name="user" />
                  </span>
                  <h3>Informações do paciente</h3>
                </div>
                <div className="segmented">
                  {["Cadastro", "Contato", "Complemento"].map((s) => (
                    <Button
                      key={s}
                      variant={section === s ? "chosen" : ""}
                      onClick={() => setSection(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
                <dl>
                  {dataRows.map(([k, v, tag]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>
                        {v}
                        {tag && <span className="age">{tag}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Button
                  icon="edit"
                  variant="full-width"
                  onClick={() => setModal("patient")}
                >
                  Editar informações
                </Button>
              </section>
              <div className="card-column">
                <Summary
                  title="Próximo agendamento"
                  empty="Sem próximo agendamento"
                  description="Realize o agendamento de uma nova consulta para este paciente."
                  icon="calendar"
                  action="Ver todos"
                  onClick={() => setTab(11)}
                />
                <Summary
                  title="Alerta de retorno"
                  empty={returnAlert || "Sem alerta de retorno"}
                  description={
                    returnAlert
                      ? "Alerta criado nesta sessão."
                      : "Defina um alerta de retorno para lembrar o retorno do paciente."
                  }
                  icon="bell"
                  action="Novo alerta"
                  onClick={() => setModal("alert")}
                />
              </div>
              <div className="card-column">
                <Summary
                  title="Anamnese"
                  empty="Sem anamnese preenchida"
                  description="Preencha a anamnese para iniciar o atendimento do paciente."
                  icon="file"
                  action="Preencher anamnese"
                  onClick={() => {
                    setTab(7)
                    setModal("anamnesis")
                  }}
                />
                <Summary
                  title="Orçamentos em aberto"
                  empty={
                    budgets.some((b) => b.status === "Em aberto")
                      ? "Há orçamento em aberto"
                      : "Sem orçamentos em aberto"
                  }
                  description="Acompanhe as propostas de tratamento deste paciente."
                  icon="file"
                  action="Ver orçamentos"
                  onClick={() => setTab(1)}
                />
              </div>
            </div>
            <section className="card notes">
              <div className="card-title">
                <span className="title-icon">
                  <Icon name="edit" />
                </span>
                <h3>Notas Gerais</h3>
                <Button icon="plus" onClick={() => setModal("note")}>
                  Adicionar nota
                </Button>
              </div>
              {notes.length ? (
                notes.map((n, i) => (
                  <div className="note" key={i}>
                    <span>{n.date}</span>
                    <p>{n.text}</p>
                  </div>
                ))
              ) : (
                <Empty
                  compact
                  icon="edit"
                  title="Sem notas gerais"
                  description="Registre aqui observações importantes sobre o paciente para manter todas as informações organizadas em um só lugar."
                />
              )}
            </section>
          </>
        )}
        {tab === 1 && (
          <>
            {toolbar(
              "Orçamentos",
              <>
                <Button
                  icon="folder"
                  onClick={() =>
                    setNotice(
                      "As oportunidades estão agrupadas por tratamento nesta lista.",
                    )
                  }
                >
                  Agrupar oportunidades
                </Button>
                <Button
                  icon="plus"
                  variant="primary"
                  onClick={() => setModal("budget")}
                >
                  Novo Orçamento
                </Button>
              </>,
            )}
            <Table
              headers={[
                "Status",
                "Data",
                "Tratamento",
                "Responsável",
                "Contrato",
                "Valor",
                "Ações",
              ]}
              rows={budgets.map((b) => [
                <span
                  className={`badge ${
                    b.status === "Aprovado" ? "success" : "warning"
                  }`}
                >
                  {b.status}
                </span>,
                "02/10/2026",
                b.name,
                <span className="initials">LR</span>,
                "—",
                <strong className="green-text">{money(b.value)}</strong>,
                <Button
                  icon="search"
                  aria-label="Visualizar orçamento"
                  onClick={() => setModal("view-budget:" + budgets.indexOf(b))}
                />,
              ])}
            />
          </>
        )}
        {tab === 2 && (
          <>
            {toolbar(
              "Financeiro",
              <>
                <Button disabled>Crédito do Paciente</Button>
                <Button icon="calendar" onClick={() => setModal("monthly")}>
                  Adicionar Mensalidades
                </Button>
                <Button
                  icon="plus"
                  variant="primary"
                  onClick={() => setModal("finance")}
                >
                  Adicionar Lançamento
                </Button>
                {ana && (
                  <Button onClick={() => setModal("installments")}>
                    Parcelas da referência
                  </Button>
                )}
              </>,
            )}
            <section className="card finance-table">
              <Table
                dark
                headers={[
                  "",
                  "Lançamento",
                  "Hora",
                  "Descrição",
                  "Contrato",
                  "Valor a pagar",
                  "Valor pago",
                  "Saldo",
                  "Forma pagto.",
                  "Parcelas",
                  "Pagamento",
                  "Status",
                ]}
                rows={finances.map((f, i) => [
                  <div className="menu-anchor">
                    <Button
                      icon="more"
                      aria-label="Ações do lançamento"
                      onClick={() => setMenu(menu === i ? null : i)}
                    />
                    {menu === i && (
                      <>
                        <div
                          className="menu-dismiss"
                          onClick={() => setMenu(null)}
                        />
                        <div className="context-menu">
                          <Button disabled>Excluir Lançamento</Button>
                          <Button
                            onClick={() => {
                              setModal(`cancel-payment:${i}`)
                              setMenu(null)
                            }}
                            disabled={!f.paid}
                          >
                            Cancelar Pagamento
                          </Button>
                          <Button disabled>Recibo</Button>
                          <Button
                            onClick={() => {
                              if (ana || i !== 0) {
                                setNotice("Parcelamento de novos lançamentos ainda não disponível. As parcelas da referência são um contexto separado.")
                                setMenu(null)
                                return
                              }
                              setModal("installments")
                              setMenu(null)
                            }}
                          >
                            Parcelas
                          </Button>
                        </div>
                      </>
                    )}
                  </div>,
                  "02/10/2026",
                  "14:37",
                  f.name,
                  "—",
                  money(f.value),
                  money(f.paid ? f.value : 0),
                  <span className="blue-text">
                    {money(f.paid ? 0 : f.value)}
                  </span>,
                  "Pix",
                  f.count,
                  f.paid ? "17/09/2026" : "—",
                  <div className="steps">
                    {[1, 2, 3, 4].map((n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </div>,
                ])}
              />
            </section>
            <div className="balance">
              Saldo a pagar{" "}
              <strong>
                {money(
                  finances.reduce((s, f) => s + (f.paid ? 0 : f.value), 0),
                )}
              </strong>
            </div>
          </>
        )}
        {tab === 3 && (
          <div className="with-sidebar">
            <aside>
              <h3>Pastas</h3>
              <Button
                icon="plus"
                variant="full-width"
                onClick={() => setModal("folder")}
              >
                Nova Pasta
              </Button>
              {["Todas as Fotos", ...folders].map((f) => (
                <Button
                  key={f}
                  icon="folder"
                  variant={folder === f ? "folder-active" : "folder"}
                  onClick={() => setFolder(f)}
                >
                  {f}
                  <span className="count">
                    {
                      files.Fotos.filter(
                        (x) => f === "Todas as Fotos" || x.folder === f,
                      ).length
                    }
                  </span>
                </Button>
              ))}
            </aside>
            <div className="sidebar-content">
              {toolbar(
                folder,
                <>
                  <Button
                    icon="photo"
                    onClick={() =>
                      setNotice(
                        "A câmera intraoral requer um dispositivo e integração não disponíveis neste protótipo.",
                      )
                    }
                  >
                    Câmera Intraoral
                  </Button>
                  <Button
                    icon="plus"
                    variant="primary"
                    onClick={() => openFile("Fotos")}
                  >
                    Adicionar Foto
                  </Button>
                </>,
              )}
              <section className="card">
                {files.Fotos.filter(
                  (f) => folder === "Todas as Fotos" || f.folder === folder,
                ).length ? (
                  <div className="gallery">
                    {files.Fotos.filter(
                      (f) => folder === "Todas as Fotos" || f.folder === folder,
                    ).map((f) => (
                      <figure key={f.url}>
                        <img src={f.url} alt={f.name} />
                        <figcaption>
                          {f.name}
                          <small>Pré-visualização local</small>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                ) : (
                  <Empty
                    icon="photo"
                    title="Nenhuma foto adicionada"
                    description="Adicione fotos, exames ou radiografias para visualizá-los aqui."
                  />
                )}
              </section>
            </div>
          </div>
        )}
        {tab === 4 && (
          <>
            <details open className="accordion">
              <summary>Planos de Tratamento Aprovados</summary>
              {ana ? (
                <div className="plan-row">
                  <span>05/05/2025</span>
                  <span>
                    Profissional: <strong>EVERSON JUNIOR</strong>
                  </span>
                  <span>Valor Total: R$ 16.400,00</span>
                  <span>
                    Status: <span className="badge warning">Em aberto</span>
                  </span>
                </div>
              ) : (
                <p className="muted padded">
                  Nenhum plano de tratamento neste contexto.
                </p>
              )}
            </details>
            <details open className="accordion">
              <summary>Ficha Clínica</summary>
              <div className="padded">
                {toolbar(
                  "",
                  <>
                    <Button icon="print" onClick={() => window.print()}>
                      Imprimir
                    </Button>
                    <Button
                      icon="plus"
                      variant="primary"
                      onClick={() => setModal("clinical")}
                    >
                      Novo
                    </Button>
                  </>,
                )}
                <Select
                  label="Listar Procedimentos"
                  options={[
                    "Todos os procedimentos",
                    "Procedimentos executados",
                  ]}
                />
                <Table
                  headers={[
                    "Ações",
                    "Data",
                    "Dente",
                    "Procedimentos Executados",
                    "Profissional",
                    "Detalhes Próx. Consulta",
                    "Obs",
                    "Assinatura Paciente",
                  ]}
                  rows={files.Clínica.map((f) => [
                    "—",
                    f.date,
                    f.text || "—",
                    f.name,
                    "Demonstração",
                    "—",
                    "—",
                    "Não assinado",
                  ])}
                />
              </div>
            </details>
          </>
        )}
        {tab === 5 && (
          <div className="with-sidebar">
            <aside>
              <h3>Fichas de Especialidades</h3>
              <Button icon="folder" variant="folder-active">
                Todas as Fichas
                <span className="count">{files.Fichas.length}</span>
              </Button>
            </aside>
            <div className="sidebar-content">
              {toolbar(
                "Todas as Fichas",
                <Button
                  icon="plus"
                  variant="primary"
                  onClick={() => setModal("specialty")}
                >
                  Nova Ficha
                </Button>,
              )}
              <section className="card">
                {files.Fichas.length ? (
                  entryTable("Fichas")
                ) : (
                  <Empty
                    title="Nenhuma ficha cadastrada"
                    description="Crie uma nova ficha para começar o acompanhamento do paciente."
                  />
                )}
              </section>
            </div>
          </div>
        )}
        {tab === 6 && (
          <div className="odonto-layout">
            <div>
              {toolbar("Odontograma")}
              <Odontogram selected={selected} onSelect={toggleTooth} />
              <p className="technical-note">
                Representação vetorial de protótipo. Anatomia não validada para
                uso clínico.
              </p>
            </div>
            <div>
              {toolbar(
                "Procedimentos",
                <Button icon="print" onClick={() => window.print()}>
                  Imprimir
                </Button>,
              )}
              <section className="card procedures">
                <div className="actions right">
                  <Button
                    icon="plus"
                    variant="primary"
                    onClick={() => setModal("procedure")}
                  >
                    Adicionar procedimento
                  </Button>
                </div>
                <Table
                  headers={["Data", "Dente", "Procedimento"]}
                  rows={procedures.map((f) => [
                    f.date,
                    <span className="badge">{f.text}</span>,
                    f.name,
                  ])}
                />
                <div className="table-footer">
                  {procedures.length} procedimentos
                </div>
              </section>
            </div>
          </div>
        )}
        {tab === 7 && (
          <>
            {toolbar(
              "Anamnese",
              <>
                <Button
                  icon="refresh"
                  aria-label="Atualizar"
                  onClick={() => setNotice("A lista local está atualizada.")}
                />
                <Button
                  icon="plus"
                  variant="primary"
                  onClick={() => setModal("anamnesis")}
                >
                  Nova Anamnese
                </Button>
              </>,
            )}
            <section className="card">
              {files.Anamnese.length ? (
                files.Anamnese.map((f, i) => (
                  <div className="padded" key={i}>
                    <h3>{f.name}</h3>
                    <p>{f.text}</p>
                    <span className="badge warning">
                      Rascunho local · sem questionário clínico oficial
                    </span>
                  </div>
                ))
              ) : (
                <Empty
                  title="Paciente sem anamnese preenchida"
                  description="Registre o histórico de saúde do paciente, receba alertas importantes e agilize a emissão de documentos com assinatura eletrônica."
                />
              )}
            </section>
          </>
        )}
        {tab === 8 && (
          <>
            {toolbar(
              "Documentos",
              <>
                <Button icon="file" onClick={() => openFile("Documentos")}>
                  Adicionar Arquivo
                </Button>
                <Button
                  icon="plus"
                  variant="primary"
                  onClick={() => setModal("document")}
                >
                  Adicionar Documento
                </Button>
              </>,
            )}
            <section className="card">
              {entryTable("Documentos")}
              <div className="pagination">
                <Button disabled>Anterior</Button>
                <span>Página 1 de 1</span>
                <span>{files.Documentos.length} registros</span>
                <Button disabled>Próxima</Button>
              </div>
            </section>
          </>
        )}
        {tab === 9 && (
          <>
            {toolbar(
              "Exames",
              <Button
                icon="plus"
                variant="primary"
                onClick={() => openFile("Exames")}
              >
                Adicionar Exame
              </Button>,
            )}
            <section className="card">
              {files.Exames.length ? (
                entryTable("Exames")
              ) : (
                <Empty
                  title="Nenhum exame adicionado"
                  description="Adicione um arquivo para consultar os exames deste paciente."
                  icon="photo"
                />
              )}
            </section>
            <p className="technical-note">
              Arquivos disponíveis somente nesta sessão. Não há envio ou
              armazenamento em servidor.
            </p>
          </>
        )}
        {tab === 10 && (
          <>
            {toolbar("Recibos")}
            <section className="card">
              {files.Recibos.length ? (
                files.Recibos.map((f, i) => (
                  <div key={i} className="padded">
                    <h3>{f.name}</h3>
                    <p>{f.text}</p>
                    <span className="badge warning">
                      Simulação local · sem validade fiscal
                    </span>
                  </div>
                ))
              ) : (
                <Empty
                  title="Ainda não existem recibos gerados"
                  description="Emita recibos para documentar os pagamentos realizados pelos pacientes na clínica."
                />
              )}
            </section>
          </>
        )}
        {tab === 11 && (
          <>
            {toolbar(
              "Agendamentos",
              <>
                <Button icon="download" onClick={downloadCSV}>
                  Exportar
                </Button>
                <Button icon="print" onClick={() => window.print()}>
                  Imprimir
                </Button>
              </>,
            )}
            <section className="card appointments">
              <Table
                headers={[
                  "Data",
                  "Horário",
                  "Status",
                  "Profissional",
                  "Procedimentos",
                  "Observação",
                  "Marcador / Categoria",
                ]}
                rows={
                  ana && page === 1
                    ? schedules.map((s) => [
                        s[0],
                        s[1],
                        <span
                          className={`schedule-status ${
                            s[2].includes("Atendido") ? "attended" : ""
                          }`}
                        >
                          <i />
                          {s[2]}
                        </span>,
                        s[3],
                        s[4] || "—",
                        "—",
                        "—",
                      ])
                    : []
                }
              />
              <div className="pagination">
                <span>
                  {ana
                    ? "11 registros na referência · 8 linhas legíveis disponíveis"
                    : "0 registros"}
                </span>
                <span className="pagination-spacer" />
                <span>Linhas por página: 10</span>
                <span>
                  Página {page} de {ana ? 2 : 1}
                </span>
                <Button
                  icon="arrow"
                  aria-label="Página anterior"
                  disabled={page === 1}
                  onClick={() => setPage(1)}
                />
                <Button
                  icon="chevron"
                  aria-label="Próxima página"
                  disabled={!ana || page === 2}
                  onClick={() => setPage(2)}
                />
              </div>
              {page === 2 && (
                <p className="technical-note">
                  Os registros da segunda página não estão visíveis na
                  referência e não foram inventados.
                </p>
              )}
            </section>
          </>
        )}
      </main>
      <footer className="app-footer">
        <span>BusinessOS Odonto</span>
        <span>
          Prontuário do paciente <span className="footer-dot">·</span> Protótipo
          funcional
        </span>
        <Icon name="shield" size={14} />
      </footer>
      {notice && (
        <div className="toast" role="status">
          <Icon name="file" />
          {notice}
          <Button
            icon="close"
            aria-label="Fechar aviso"
            onClick={() => setNotice("")}
          />
        </div>
      )}
      {modal && (
        <AppModal
          modal={modal}
          close={() => setModal("")}
          saved={saved}
          name={name}
          phone={phone}
          email={email}
          observation={observation}
          registration={registration}
          onPatient={(n, p, e, o, r) => {
            setName(n)
            setPhone(p)
            setEmail(e)
            setObservation(o)
            setRegistration(r)
            saved()
          }}
          addEntry={addFile}
          addNote={(e) => {
            setNotes((p) => [...p, e])
            saved()
          }}
          addFolder={(s) => {
            if (folders.includes(s)) {
              setNotice("Já existe uma pasta com esse nome.")
              return
            }
            setFolders((p) => [...p, s])
            saved()
          }}
          addBudget={(b) => {
            setBudgets((p) => [...p, b])
            saved()
          }}
          addFinance={(f) => {
            setFinances((p) => [...p, f])
            saved()
          }}
          selected={selected}
          toggleTooth={toggleTooth}
          addProcedure={(e) => {
            setProcedures((p) => [...p, e])
            setSelected([])
            saved()
          }}
          changePatient={changePatient}
          patient={patient}
          setAlert={(s) => {
            setReturnAlert(s)
            saved()
          }}
          budgets={budgets}
          installments={installments}
          setInstallments={(update) => {
            const next = typeof update === "function" ? update(installments) : update
            setInstallments(next)
            if (!ana) {
              setFinances(rows => rows.map((row, i) => i === 0
                ? { ...row, paid: next.every(x => x.paid), value: next.reduce((sum, x) => sum + x.value, 0) }
                : row))
            }
          }}
          activeInstallment={activeInstallment}
          setActiveInstallment={setActiveInstallment}
          setModal={setModal}
          onCancelPayment={(i) => {
            setFinances((p) =>
              p.map((f, j) => (i === j ? { ...f, paid: false } : f)),
            )
            if (!ana && i === 0) setInstallments(xs => xs.map(x => ({ ...x, paid: false })))
            saved()
          }}
          onRemove={(kind, i) => {
            setFiles((p) => ({
              ...p,
              [kind]: p[kind].filter((_, j) => i !== j),
            }))
            saved()
          }}
        />
      )}
    </div>
  )
}
function Summary({
  title,
  empty,
  description,
  icon,
  action,
  onClick,
}: {
  title: string
  empty: string
  description: string
  icon: string
  action: string
  onClick: () => void
}) {
  return (
    <section className="card summary-card">
      <div className="card-title">
        <span className="title-icon">
          <Icon name={icon} />
        </span>
        <h3>{title}</h3>
      </div>
      <Empty compact title={empty} description={description} icon={icon} />
      <Button variant="full-width" onClick={onClick}>
        {action}
        <Icon name="chevron" size={14} />
      </Button>
    </section>
  )
}
type ModalProps = {
  modal: string
  close: () => void
  saved: () => void
  name: string
  phone: string
  email: string
  observation: string
  registration: Registration
  onPatient: (n: string, p: string, e: string, o: string, r: Registration) => void
  addEntry: (k: string, e: Entry) => void
  addNote: (e: Entry) => void
  addFolder: (s: string) => void
  addBudget: (b: Budget) => void
  addFinance: (f: Finance) => void
  selected: number[]
  toggleTooth: (n: number) => void
  addProcedure: (e: Entry) => void
  changePatient: (s: string) => void
  patient: string
  setAlert: (s: string) => void
  budgets: Budget[]
  installments: {
    n: number
    date: string
    paid: boolean
    value: number
    form: string
  }[]
  setInstallments: React.Dispatch<React.SetStateAction<{
    n: number
    date: string
    paid: boolean
    value: number
    form: string
  }[]>>
  activeInstallment: number
  setActiveInstallment: (n: number) => void
  setModal: (s: string) => void
  onCancelPayment: (i: number) => void
  onRemove: (k: string, i: number) => void
}
function AppModal(p: ModalProps) {
  const [sub, setSub] = useState("Dados cadastrais")
  const [text, setText] = useState("")
  const [title, setTitle] = useState("")
  const [model, setModel] = useState("")
  const [responsible, setResponsible] = useState("")
  const [mode, setMode] = useState("Nova")
  const [draftName, setDraftName] = useState(p.name)
  const [draftPhone, setDraftPhone] = useState(p.phone)
  const [draftEmail, setDraftEmail] = useState(p.email)
  const [draftObservation, setDraftObservation] = useState(p.observation)
  const [draftRegistration, setDraftRegistration] = useState(p.registration)
  const updateRegistration = (key: keyof Registration, value: string) => setDraftRegistration(r => ({...r, [key]: value}))
  const [prepared, setPrepared] = useState(false)
  const [included, setIncluded] = useState(false)
  const [budgetTeeth, setBudgetTeeth] = useState<number[]>([])
  const [payment, setPayment] = useState("Boleto")
  const [value, setValue] = useState("475")
  const [date, setDate] = useState(today())
  const [receipt, setReceipt] = useState("Sem recibo")
  const [dirty, setDirty] = useState(false)
  const [count, setCount] = useState("1")
  const [error, setError] = useState("")
  const m = p.modal
  const part = p.installments[p.activeInstallment]
  useEffect(() => {
    setError("")
    if (m === "receive") {
      setReceipt("Sem recibo")
      setDate(today())
    }
  }, [m])
  const foot = (action: () => void, label = "Salvar", disabled = false) => (
    <>
      <Button onClick={p.close}>Cancelar</Button>
      <Button variant="primary" onClick={action} disabled={disabled}>
        {label}
      </Button>
    </>
  )
  const validate = (action: () => void) => {
    if (!title.trim()) {
      setError("Preencha o nome ou a descrição para continuar.")
      return
    }
    action()
  }
  const local = (
    <p className="local-info">
      <Icon name="shield" size={14} /> Demonstração local. Alterações não são
      enviadas a um servidor.
    </p>
  )
  const errorView = error && (
    <p className="form-error" role="alert">
      {error}
    </p>
  )
  if (m === "context")
    return (
      <Modal title="Contextos de demonstração" close={p.close}>
        <p className="muted">
          As referências pertencem a dois pacientes. A troca de contexto
          reinicia as alterações locais para evitar misturar dados.
        </p>
        <div className="context-options">
          <Button
            variant={p.patient === "rosangela" ? "soft" : ""}
            onClick={() => p.changePatient("rosangela")}
          >
            Rosangela · telas 06–13
          </Button>
          <Button
            variant={p.patient === "ana" ? "soft" : ""}
            onClick={() => p.changePatient("ana")}
          >
            Ana Maria · telas 14–26
          </Button>
        </div>
        {local}
      </Modal>
    )
  if (m === "patient")
    return (
      <Modal
        title="Informações do paciente"
        close={p.close}
        footer={foot(() => {
          if (!draftName.trim()) {
            setError("O nome é obrigatório.")
            return
          }
          if (draftEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draftEmail)) {
            setError("Informe um email válido.")
            return
          }
          if (draftRegistration.birth && draftRegistration.birth > today()) {
            setError("A data de nascimento não pode estar no futuro.")
            return
          }
          p.onPatient(draftName, draftPhone, draftEmail, draftObservation, draftRegistration)
        })}
      >
        <div className="segmented">
          {["Dados cadastrais", "Contato", "Dados complementares"].map((s) => (
            <Button
              key={s}
              variant={sub === s ? "chosen" : ""}
              onClick={() => setSub(s)}
            >
              {s}
            </Button>
          ))}
        </div>
        <div className="form-grid">
          {sub === "Dados cadastrais" ? (
            <>
              <Field
                label="Nome"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
              />
              <Field label="Apelido" value={draftRegistration.nickname} onChange={e => updateRegistration("nickname", e.target.value)} />
              <Field
                label="Nascimento"
                type="date"
                value={draftRegistration.birth}
                onChange={e => updateRegistration("birth", e.target.value)}
              />
              <Select
                label="Gênero"
                options={["Feminino", "Masculino", "Outro"]}
                value={draftRegistration.gender}
                onChange={e => updateRegistration("gender", e.target.value)}
              />
              <Field
                label="CPF"
                value={draftRegistration.cpf}
                onChange={e => updateRegistration("cpf", e.target.value)}
              />
              <Field label="RG" value={draftRegistration.rg} onChange={e => updateRegistration("rg", e.target.value)} />
              <Select
                label="Estado Civil"
                value={draftRegistration.civil}
                onChange={e => updateRegistration("civil", e.target.value)}
                options={[
                  "Solteiro(a)",
                  "Casado(a)",
                  "Divorciado(a)",
                  "Viúvo(a)",
                ]}
              />
              <Select
                label="Escolaridade"
                value={draftRegistration.education}
                onChange={e => updateRegistration("education", e.target.value)}
                options={[
                  "Selecione...",
                  "Ensino fundamental",
                  "Ensino médio",
                  "Ensino superior",
                ]}
              />
              <Select
                label="Como conheceu?"
                value={draftRegistration.source}
                onChange={e => updateRegistration("source", e.target.value)}
                options={["Selecione...", "Indicação", "Internet"]}
              />
              <Textarea
                label="Observações"
                value={draftObservation}
                onChange={(e) => setDraftObservation(e.target.value)}
              />
            </>
          ) : sub === "Contato" ? (
            <>
              <Field
                label="Telefone"
                value={draftPhone}
                onChange={(e) => setDraftPhone(e.target.value)}
              />
              <Field
                label="Email"
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
              />
            </>
          ) : (
            <Textarea
              label="Observações complementares"
              value={draftObservation}
              onChange={(e) => setDraftObservation(e.target.value)}
            />
          )}
        </div>
        {errorView}
        {local}
      </Modal>
    )
  if (m === "budget")
    return (
      <Modal
        title="Orçamento"
        close={p.close}
        wide
        footer={foot(
          () =>
            validate(() =>
              p.addBudget({
                name: title,
                value: included ? budgetTeeth.length * 112.9 : 0,
                status: "Em aberto",
              }),
            ),
          "Salvar",
          !included,
        )}
      >
        <div className="budget-layout">
          <div>
            <div className="form-grid">
              <Field
                label="Tratamento"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Select
                label="Orçamento criado por"
                options={["EVERSON JUNIOR · demonstração"]}
              />
              <Textarea
                label="Observações"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <Select label="Tabela" options={["Particular"]} />
            </div>
            <div className="procedure-editor">
              {!prepared ? (
                <>
                  <Field
                    label="Inserir Procedimento"
                    placeholder="Buscar por nome ou código"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  />
                  {(!model ||
                    "0960 rest. resina fotopolimerizável".includes(
                      model.toLowerCase(),
                    )) && (
                    <Button
                      variant="full-width"
                      onClick={() => setPrepared(true)}
                    >
                      0960 - Rest. Resina Fotopolimerizável - Clas I, V ou VI
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <h3>
                    0960 - Rest. Resina Fotopolimerizável - Clas I, V ou VI
                  </h3>
                  <div className="form-grid">
                    <Field label="Dentista" value="EVERSON JUNIOR" readOnly />
                    <Field label="Valor unitário" value="R$ 112,90" readOnly />
                  </div>
                  <Odontogram selected={p.selected} onSelect={p.toggleTooth} />
                  <Button
                    icon="plus"
                    variant="primary"
                    disabled={!p.selected.length}
                    onClick={() => {
                      setIncluded(true)
                      setBudgetTeeth([...p.selected])
                      setPrepared(false)
                    }}
                  >
                    Adicionar ao orçamento
                  </Button>
                </>
              )}
            </div>
          </div>
          <section className="budget-summary">
            <h2>Orçamento</h2>
            <div className="summary-items">
              {included && (
                <div className="budget-item">
                  <h3>0960 - Rest. Resina Fotopolimerizável</h3>
                  <p>EVERSON JUNIOR</p>
                  <p>Dentes: {budgetTeeth.join(", ")}</p>
                  <strong>{money(budgetTeeth.length * 112.9)}</strong>
                  <Button icon="close" onClick={() => setIncluded(false)}>
                    Remover
                  </Button>
                </div>
              )}
            </div>
            <div className="total">
              Total Particular
              <strong>{money(included ? budgetTeeth.length * 112.9 : 0)}</strong>
            </div>
            <Select
              label="Forma de pagamento"
              options={[
                "Definir forma de pagamento",
                "Pix",
                "Boleto",
                "Cartão de Crédito",
                "Dinheiro",
              ]}
            />
            <Button
              variant="primary full-width"
              disabled={!included}
              onClick={() => {
                if (!title.trim()) {
                  setError("Preencha o tratamento antes de aprovar.")
                  return
                }
                p.setModal("approve-budget")
              }}
            >
              Aprovar
            </Button>
          </section>
        </div>
        {errorView}
        {local}
      </Modal>
    )
  if (m === "approve-budget")
    return (
      <Modal
        title="Aprovar orçamento"
        close={p.close}
        footer={foot(() => {
          p.addBudget({
            name: title || "Restauração em resina",
            value: budgetTeeth.length * 112.9,
            status: "Aprovado",
          })
        }, "Confirmar aprovação")}
      >
        <p>
          Aprovar esta proposta somente na demonstração? Nenhum lançamento
          financeiro será criado automaticamente.
        </p>
        {local}
      </Modal>
    )
  if (m.startsWith("view-budget:")) {
    const b = p.budgets[Number(m.split(":")[1])]
    return (
      <Modal title="Detalhes do orçamento" close={p.close}>
        <h3>{b.name}</h3>
        <p className="padded">{money(b.value)}</p>
        <span className="badge success">{b.status}</span>
        {local}
      </Modal>
    )
  }
  if (m === "finance" || m === "monthly")
    return (
      <Modal
        title={
          m === "monthly" ? "Adicionar Mensalidades" : "Adicionar Lançamento"
        }
        close={p.close}
        footer={foot(() =>
          validate(() => {
            if (
              Number(value) <= 0 ||
              !date ||
              Number(count) < 1 ||
              !Number.isInteger(Number(count))
            ) {
              setError("Informe valor, data e quantidade válidos.")
              return
            }
            p.addFinance({
              name: title,
              value: Number(value) * (m === "monthly" ? Number(count) : 1),
              paid: false,
              count: m === "monthly" ? Number(count) : 1,
            })
          }),
        )}
      >
        <div className="form-grid">
          <Field
            label="Descrição"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Field
            label={m === "monthly" ? "Valor de cada mensalidade" : "Valor"}
            type="number"
            min=".01"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <Field
            label={m === "monthly" ? "Primeiro vencimento" : "Vencimento"}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          {m === "monthly" && (
            <Field
              label="Quantidade de mensalidades"
              type="number"
              min="1"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
          )}
          <Select
            label="Forma de pagamento"
            options={["Boleto", "Pix", "Dinheiro", "Cartão de Crédito"]}
          />
        </div>
        {errorView}
        {local}
      </Modal>
    )
  if (m === "installments" || m === "receive" || m === "edit-installment")
    return (
      <>
        <Modal
          title="Parcelas"
          wide
          close={p.close}
          footer={<Button onClick={p.close}>Fechar</Button>}
        >
          <Table
            headers={[
              "Parcela",
              "Vencimento",
              "Pagamento",
              "Recebimento",
              "Status",
              "Transação",
              "Forma de Pagamento",
              "Valor",
              "Obs",
              "Recibo/NFSe",
              "Ações",
            ]}
            rows={p.installments.map((x, i) => [
              x.n,
              x.date,
              x.paid ? x.date : "—",
              x.paid ? x.date : "—",
              <span className={`badge ${x.paid ? "success" : "warning"}`}>
                {x.paid ? "Recebido" : "A vencer"}
              </span>,
              "—",
              x.form,
              money(x.value),
              "—",
              "—",
              <div className="actions">
                <Button
                  icon="download"
                  disabled={x.paid}
                  aria-label={`Receber parcela ${x.n}`}
                  onClick={() => {
                    p.setActiveInstallment(i)
                    p.setModal("receive")
                  }}
                />
                <Button
                  icon="edit"
                  disabled={x.paid}
                  aria-label={`Editar parcela ${x.n}`}
                  onClick={() => {
                    p.setActiveInstallment(i)
                    setValue(String(x.value))
                    setDate(x.date)
                    setPayment(x.form)
                    setDirty(false)
                    p.setModal("edit-installment")
                  }}
                />
              </div>,
            ])}
          />
          {local}
        </Modal>
        {m === "receive" && (
          <Modal
            title="Confirmar Recebimento"
            close={() => p.setModal("installments")}
            footer={foot(() => {
              if (!date) {
                setError("Informe a data de recebimento.")
                return
              }
              p.setInstallments((xs) =>
                xs.map((x, i) =>
                  i === p.activeInstallment ? { ...x, paid: true } : x,
                ),
              )
              if (receipt === "Recibo")
                p.addEntry("Recibos", {
                  name: `Recibo demonstrativo · parcela ${part.n}`,
                  text: `${p.name} · ${money(part.value)} · Sem validade fiscal`,
                  date,
                })
              p.setModal("installments")
            }, "OK")}
          >
            <fieldset>
              <legend>Informações de checkout</legend>
              <p>Nosso Número: —</p>
              <p>Sacado: {p.name}</p>
            </fieldset>
            <div className="form-grid">
              <Field
                label="Vencimento"
                type="date"
                value={part.date}
                readOnly
              />
              <Field
                label="Valor da parcela"
                value={money(part.value)}
                readOnly
              />
              <Field
                label="Data de recebimento"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="radio-row">
              {["Sem recibo", "Recibo"].map((s) => (
                <label key={s}>
                  <input
                    type="radio"
                    name="receipt"
                    checked={receipt === s}
                    onChange={() => setReceipt(s)}
                  />
                  {s}
                </label>
              ))}
            </div>
            {errorView}
            {local}
          </Modal>
        )}
        {m === "edit-installment" && (
          <Modal
            title="Editar Parcela"
            wide
            close={() => p.setModal("installments")}
            footer={foot(
              () => {
                if (Number(value) <= 0 || !date) {
                  setError("Informe valor e vencimento válidos.")
                  return
                }
                p.setInstallments((xs) =>
                  xs.map((x, i) =>
                    i === p.activeInstallment
                      ? { ...x, value: Number(value), date, form: payment }
                      : x,
                  ),
                )
                p.setModal("installments")
              },
              "OK",
              !dirty,
            )}
          >
            <div className="budget-layout">
              <div>
                <h3>Parcela {part.n}</h3>
                <p className="muted">Valor original: {money(part.value)}</p>
                <h3 className="padded">Forma de Pagamento</h3>
                <div className="radio-row wrap">
                  {[
                    "Boleto",
                    "Cartão de Crédito",
                    "Cartão de Débito",
                    "Cheque",
                    "Dinheiro",
                    "Pix",
                    "Transferência",
                    "Múltiplas",
                  ].map((s) => (
                    <label key={s}>
                      <input
                        type="radio"
                        name="pay"
                        checked={payment === s}
                        onChange={() => {
                          setPayment(s)
                          setDirty(true)
                        }}
                      />
                      {s}
                    </label>
                  ))}
                </div>
                <div className="form-grid">
                  <Field label="Sacado" value={p.name} readOnly />
                  <Field
                    label="Vencimento"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value)
                      setDirty(true)
                    }}
                  />
                  <Field
                    label="Valor"
                    type="number"
                    value={value}
                    onChange={(e) => {
                      setValue(e.target.value)
                      setDirty(true)
                    }}
                  />
                  <Field
                    label="Desconto"
                    type="number"
                    min="0"
                    defaultValue="0"
                    onChange={(e) => {
                      const discount = Number(e.target.value)
                      if (discount >= 0 && discount < part.value) {
                        setValue(String(part.value - discount))
                        setDirty(true)
                      }
                    }}
                  />
                </div>
              </div>
              <div>
                <h3>Próximas Parcelas</h3>
                <Table
                  headers={["Parcela", "Data", "Valor"]}
                  rows={p.installments
                    .slice(p.activeInstallment + 1, p.activeInstallment + 6)
                    .map((x) => [x.n, x.date, money(x.value)])}
                />
              </div>
            </div>
            {errorView}
            {local}
          </Modal>
        )}
      </>
    )
  if (m.startsWith("cancel-payment:"))
    return (
      <Modal
        title="Cancelar pagamento?"
        close={p.close}
        footer={foot(
          () => p.onCancelPayment(Number(m.split(":")[1])),
          "Confirmar cancelamento",
        )}
      >
        <p>
          O lançamento voltará a ter saldo em aberto somente nesta sessão.
          Nenhuma operação bancária será realizada.
        </p>
        {local}
      </Modal>
    )
  if (m.startsWith("remove:"))
    return (
      <Modal
        title="Remover registro?"
        close={p.close}
        footer={foot(
          () => p.onRemove(m.split(":")[1], Number(m.split(":")[2])),
          "Remover",
        )}
      >
        <p>O registro será removido do estado local desta demonstração.</p>
      </Modal>
    )
  if (m === "anamnesis")
    return (
      <Modal
        title="Nova Anamnese"
        close={p.close}
        footer={foot(
          () => {
            p.addEntry("Anamnese", {
              name: "Anamnese · rascunho de demonstração",
              text: `Responsável: ${responsible}. Formulário clínico oficial não disponível neste projeto.`,
              date: today(),
            })
            p.saved()
          },
          "Criar anamnese",
          !responsible || mode === "Última preenchida",
        )}
      >
        <p>Selecione o tipo de anamnese</p>
        <div className="radio-row">
          {["Nova", "Última preenchida"].map((s) => (
            <label key={s}>
              <input
                type="radio"
                name="mode"
                checked={mode === s}
                onChange={() => setMode(s)}
              />
              {s}
            </label>
          ))}
        </div>
        {mode === "Última preenchida" && (
          <p className="local-info">Não há anamnese anterior neste contexto.</p>
        )}
        <p className="padded">
          Escolha o responsável pelo preenchimento da anamnese
        </p>
        <div className="form-grid">
          {["Paciente", "Profissional"].map((s) => (
            <label
              className={`responsible-card ${
                responsible === s ? "selected" : ""
              }`}
              key={s}
            >
              <input
                type="radio"
                name="responsible"
                checked={responsible === s}
                onChange={() => setResponsible(s)}
              />
              <div>
                <h3>{s}</h3>
                {(s === "Paciente"
                  ? [
                      "Otimização de tempo de consulta e agenda.",
                      "Engajamento e protagonismo do paciente.",
                      "Padronização e qualidade dos dados.",
                    ]
                  : [
                      "Precisão técnica imediata.",
                      "Atendimento personalizado.",
                      "Flexibilidade para adaptar perguntas.",
                    ]
                ).map((t) => (
                  <p key={t}>
                    <Icon name="check" size={16} />
                    {t}
                  </p>
                ))}
              </div>
            </label>
          ))}
        </div>
        {local}
      </Modal>
    )
  const titles: Record<string, string> = {
    note: "Adicionar nota",
    alert: "Novo alerta de retorno",
    folder: "Nova Pasta",
    specialty: "Nova Ficha de Especialidade",
    clinical: "Novo registro clínico",
    document: "Adicionar Documento",
    procedure: "Adicionar procedimento",
  }
  return (
    <Modal
      title={titles[m] || "Novo registro"}
      close={p.close}
      footer={foot(
        () => {
          if (m === "note") {
            if (!text.trim()) {
              setError("Digite o conteúdo da nota.")
              return
            }
            p.addNote({ name: "Nota", text, date: today() })
            return
          }
          validate(() => {
            if (m === "folder") {
              p.addFolder(title.trim())
              return
            }
            if (m === "alert") {
              if (!date) {
                setError("Selecione uma data.")
                return
              }
              p.setAlert(`${title} · ${date}`)
              return
            }
            if (m === "specialty" && !model) {
              setError("Selecione um modelo.")
              return
            }
            if (m === "procedure") {
              if (!p.selected.length) {
                setError("Selecione ao menos um dente no odontograma.")
                return
              }
              p.addProcedure({
                name: title,
                text: p.selected.join(", "),
                date: today(),
              })
              return
            }
            p.addEntry(
              m === "specialty"
                ? "Fichas"
                : m === "clinical"
                  ? "Clínica"
                  : "Documentos",
              { name: title, text, date: today() },
            )
            p.saved()
          })
        },
        m === "specialty" ? "Criar" : "Salvar",
      )}
    >
      <div className="form-grid">
        {m === "specialty" && (
          <Select
            label="Modelo"
            options={[
              "Selecione uma ficha de especialidade...",
              "Modelo vazio · demonstração",
            ]}
            value={model || "Selecione uma ficha de especialidade..."}
            onChange={(e) =>
              setModel(
                e.target.value.startsWith("Selecione") ? "" : e.target.value,
              )
            }
          />
        )}
        {m !== "note" && (
          <Field
            label={
              m === "folder"
                ? "Nome da pasta"
                : m === "specialty"
                  ? "Descrição"
                  : m === "procedure"
                    ? "Procedimento"
                    : "Nome / descrição"
            }
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        )}
        {m === "alert" && (
          <Field
            label="Data de retorno"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        )}
        {!["folder", "specialty", "alert"].includes(m) && (
          <Textarea
            label={m === "note" ? "Conteúdo da nota" : "Observações"}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}
      </div>
      {m === "procedure" && (
        <>
          <p className="muted">Selecione os dentes relacionados:</p>
          <Odontogram selected={p.selected} onSelect={p.toggleTooth} />
        </>
      )}
      {m === "clinical" && (
        <p className="local-info">
          Registro livre de demonstração, sem assinatura ou validação clínica.
        </p>
      )}
      {errorView}
      {local}
    </Modal>
  )
}
export default App
