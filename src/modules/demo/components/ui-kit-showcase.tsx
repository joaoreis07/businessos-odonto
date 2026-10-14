"use client";

import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Button,
  Chip,
  DataTable,
  EmptyState,
  Field,
  Modal,
  Select,
  TextInput,
  type Column,
  type IllustrationKind,
} from "@/ui";

type Row = { id: string; paciente: string; procedimento: string; status: "Aprovado" | "Em aberto" | "Cancelado"; valor: string };

const ROWS: Row[] = [
  { id: "1", paciente: "Maria Souza", procedimento: "Limpeza", status: "Aprovado", valor: "R$ 180,00" },
  { id: "2", paciente: "Carlos Lima", procedimento: "Canal", status: "Em aberto", valor: "R$ 1.250,00" },
  { id: "3", paciente: "Ana Paula", procedimento: "Clareamento", status: "Cancelado", valor: "R$ 890,00" },
];

const TONE = { Aprovado: "success", "Em aberto": "warning", Cancelado: "danger" } as const;

const COLUMNS: Column<Row>[] = [
  { key: "paciente", header: "Paciente", cell: (r) => r.paciente },
  { key: "procedimento", header: "Procedimento", cell: (r) => r.procedimento },
  { key: "status", header: "Status", cell: (r) => <Chip tone={TONE[r.status]}>{r.status}</Chip> },
  { key: "valor", header: "Valor", align: "right", cell: (r) => r.valor },
];

const ILLUSTRATIONS: { kind: IllustrationKind; title: string; description?: string }[] = [
  { kind: "agenda", title: "Sem próximo agendamento", description: "Agende uma consulta para este paciente." },
  { kind: "fotos", title: "Nenhuma foto adicionada", description: "Envie fotos para acompanhar a evolução do tratamento." },
  { kind: "dados", title: "Dados não encontrados." },
  { kind: "busca", title: "Nenhum resultado encontrado", description: "Tente buscar por outro nome ou função." },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-[14px] bg-white p-6 shadow-[0_2px_14px_rgba(20,30,50,0.06)]">
      <h2 id={id} className="mb-5 text-xl font-bold text-black">
        {title}
      </h2>
      {children}
    </section>
  );
}

function StateCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

export function UiKitShowcase() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <main className="min-h-[calc(100dvh-var(--app-header-height))] bg-[var(--home-bg)] px-5 py-10">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
        <header>
          <h1 className="text-3xl font-bold text-black">Componentes de interface</h1>
          <p className="mt-2 text-base text-muted-foreground">
            Catálogo do UI kit (<code>src/ui</code>) com os estados normal, hover, desabilitado e erro. Dados fictícios.
          </p>
        </header>

        <Section id="ui-botoes" title="Botões">
          <div className="flex flex-col gap-6">
            {(["primary", "secondary", "outline", "ghost", "danger"] as const).map((variant) => (
              <div key={variant} className="grid gap-4 sm:grid-cols-4">
                <StateCell label={`${variant} · normal`}>
                  <Button variant={variant}>Salvar</Button>
                </StateCell>
                <StateCell label="hover">
                  <Button variant={variant} forceHover>
                    Salvar
                  </Button>
                </StateCell>
                <StateCell label="desabilitado">
                  <Button variant={variant} disabled>
                    Salvar
                  </Button>
                </StateCell>
                <StateCell label="carregando">
                  <Button variant={variant} loading>
                    Salvando
                  </Button>
                </StateCell>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Pequeno</Button>
              <Button size="md">Médio</Button>
              <Button size="lg">Grande</Button>
              <Button size="icon" aria-label="Adicionar">
                <Plus />
              </Button>
              <Button size="icon" variant="outline" aria-label="Excluir">
                <Trash2 />
              </Button>
            </div>
          </div>
        </Section>

        <Section id="ui-campos" title="Campos de texto e seleção">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Nome · normal" hint="Como consta no documento.">
              {(c) => <TextInput placeholder="Nome completo" {...c} />}
            </Field>
            <Field label="Nome · hover">
              {(c) => <TextInput placeholder="Nome completo" forceHover {...c} />}
            </Field>
            <Field label="Nome · desabilitado">
              {(c) => <TextInput placeholder="Nome completo" disabled {...c} />}
            </Field>
            <Field label="E-mail · erro" error="Informe um e-mail válido." required>
              {(c) => <TextInput defaultValue="maria@" {...c} />}
            </Field>
            <Field label="Profissional · normal">
              {(c) => (
                <Select defaultValue="" {...c}>
                  <option value="" disabled>
                    Selecione
                  </option>
                  <option>Dra. Helena</option>
                  <option>Dr. Rafael</option>
                </Select>
              )}
            </Field>
            <Field label="Profissional · hover">
              {(c) => (
                <Select defaultValue="Dra. Helena" forceHover {...c}>
                  <option>Dra. Helena</option>
                </Select>
              )}
            </Field>
            <Field label="Profissional · desabilitado">
              {(c) => (
                <Select defaultValue="Dra. Helena" disabled {...c}>
                  <option>Dra. Helena</option>
                </Select>
              )}
            </Field>
            <Field label="Profissional · erro" error="Selecione um profissional." required>
              {(c) => (
                <Select defaultValue="" {...c}>
                  <option value="" disabled>
                    Selecione
                  </option>
                </Select>
              )}
            </Field>
          </div>
        </Section>

        <Section id="ui-chips" title="Chips de status">
          <div className="flex flex-wrap gap-3">
            <Chip tone="success">Aprovado</Chip>
            <Chip tone="warning">Em aberto</Chip>
            <Chip tone="danger">Cancelado</Chip>
            <Chip tone="info">Agendado</Chip>
            <Chip tone="primary">Novo</Chip>
            <Chip tone="neutral">Arquivado</Chip>
          </div>
        </Section>

        <Section id="ui-tabela" title="Tabela">
          <div className="flex flex-col gap-6">
            <DataTable caption="Orçamentos de exemplo" columns={COLUMNS} rows={ROWS} getRowId={(r) => r.id} forceHoverRowId="2" />
            <DataTable caption="Tabela vazia" columns={COLUMNS} rows={[]} getRowId={(r) => r.id} />
          </div>
        </Section>

        <Section id="ui-modal" title="Modal">
          <Button onClick={() => setModalOpen(true)}>Abrir modal</Button>
          <Modal
            open={modalOpen}
            onOpenChange={setModalOpen}
            title="Excluir orçamento"
            description="Esta ação não pode ser desfeita. O registro ficará disponível apenas na auditoria."
            footer={
              <>
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={() => setModalOpen(false)}>
                  Excluir
                </Button>
              </>
            }
          >
            <Field label="Motivo" error="Informe o motivo da exclusão." required>
              {(c) => <TextInput {...c} />}
            </Field>
          </Modal>
        </Section>

        <Section id="ui-vazios" title="Estados vazios com ilustração">
          <div className="grid gap-5 md:grid-cols-2">
            {ILLUSTRATIONS.map((item) => (
              <EmptyState
                key={item.kind}
                illustration={item.kind}
                title={item.title}
                description={item.description}
                action={item.description ? <Button size="sm">Adicionar</Button> : undefined}
              />
            ))}
          </div>
        </Section>
      </div>
    </main>
  );
}
