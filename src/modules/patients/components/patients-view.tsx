"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, UserCheck, UserPlus, Users } from "lucide-react";
import { NivoraMainContent } from "@/modules/app-shell/components/nivora-main-content";
import { PageSkeleton } from "@/shared/components/page-skeleton";
import { StatCard } from "@/shared/components/stat-card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import {
  getPatientAction,
  getPatientListKpisAction,
  getPatientQuotaAction,
  listPatientsAction,
} from "../actions/patient.actions";
import { PatientListDetailPanel } from "./patient-list-detail-panel";
import type { PatientListKpisDTO, PatientQuotaDTO } from "../services/patient.service";
import { PatientLimitDialog } from "./patient-limit-dialog";
import type {
  PatientClientDTO,
  PatientListSort,
  PatientStatusFilter,
} from "../dto/patient.dto";
import { PatientFilters } from "./patient-filters";
import { PatientFormDialog } from "./patient-form-dialog";
import { PatientTable } from "./patient-table";
import { PatientToolbar } from "./patient-toolbar";

const DEFAULT_STATUS: PatientStatusFilter = "ACTIVE";

export function PatientsView({
  canManage,
}: {
  canManage: boolean;
  canManageClinical: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PatientClientDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [cities, setCities] = useState<string[]>([]);
  const [insurances, setInsurances] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PatientStatusFilter>(DEFAULT_STATUS);
  const [city, setCity] = useState("");
  const [insurance, setInsurance] = useState("");
  const [hasUpcoming, setHasUpcoming] = useState(false);
  const [missingReturn, setMissingReturn] = useState(false);
  const [createdThisMonth, setCreatedThisMonth] = useState(false);
  const [birthdayThisMonth, setBirthdayThisMonth] = useState(false);
  const [sort, setSort] = useState<PatientListSort>("name_asc");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [limitOpen, setLimitOpen] = useState(false);
  const [editing, setEditing] = useState<PatientClientDTO | null>(null);
  const [kpis, setKpis] = useState<PatientListKpisDTO>({
    all: 0,
    active: 0,
    inactive: 0,
    newThisMonth: 0,
    newLastMonth: 0,
    birthdaysThisMonth: 0,
    returnAlert: 0,
  });
  const [quota, setQuota] = useState<PatientQuotaDTO | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<PatientClientDTO | null>(null);
  const [panelLoading, setPanelLoading] = useState(false);
  const [panelOpenMobile, setPanelOpenMobile] = useState(false);
  const initialSelectionDone = useRef(false);
  const [, startTransition] = useTransition();

  const extraFilterCount = [
    status !== DEFAULT_STATUS,
    Boolean(city),
    Boolean(insurance),
    hasUpcoming,
    missingReturn,
    createdThisMonth,
    birthdayThisMonth,
    sort !== "name_asc",
  ].filter(Boolean).length;

  const load = useCallback(async () => {
    const result = await listPatientsAction({
      search: search.trim() || undefined,
      status,
      city: city || undefined,
      insurance: insurance || undefined,
      hasUpcoming: hasUpcoming || undefined,
      missingReturn: missingReturn || undefined,
      createdThisMonth: createdThisMonth || undefined,
      birthdayThisMonth: birthdayThisMonth || undefined,
      page,
      pageSize: 20,
      sort,
    });
    if (!result.success) {
      toast.error(result.error);
      setLoading(false);
      return;
    }
    setItems(result.data.items);
    setTotal(result.data.total);
    setTotalPages(result.data.totalPages);
    setCities(result.data.cities);
    setInsurances(result.data.insurances);
    setLoading(false);
    void getPatientQuotaAction().then((quotaResult) => {
      if (quotaResult.success) setQuota(quotaResult.data);
    });
  }, [
    search,
    status,
    city,
    insurance,
    hasUpcoming,
    missingReturn,
    createdThisMonth,
    birthdayThisMonth,
    page,
    sort,
  ]);

  useEffect(() => {
    const handle = setTimeout(() => {
      startTransition(() => {
        void load();
      });
    }, 180);
    return () => clearTimeout(handle);
  }, [load]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const selectPatient = useCallback((patient: PatientClientDTO) => {
    setSelectedId(patient.id);
    setSelectedPatient(patient);
    if (!window.matchMedia("(min-width: 1280px)").matches) {
      setPanelOpenMobile(true);
    }
    setPanelLoading(true);
    void getPatientAction(patient.id).then((result) => {
      setPanelLoading(false);
      if (result.success) setSelectedPatient(result.data);
    });
  }, []);

  useEffect(() => {
    if (!isDesktop || initialSelectionDone.current || items.length === 0) return;
    initialSelectionDone.current = true;
    selectPatient(items[0]);
  }, [isDesktop, items, selectPatient]);

  const closePanel = useCallback(() => {
    setSelectedId(null);
    setSelectedPatient(null);
    setPanelOpenMobile(false);
  }, []);

  useEffect(() => {
    void getPatientListKpisAction().then((result) => {
      if (result.success) setKpis(result.data);
    });
  }, []);

  useEffect(() => {
    const patientId = searchParams.get("patientId");
    if (!patientId) return;
    router.replace(`/app/patients/${patientId}${searchParams.get("tab") ? `?tab=${searchParams.get("tab")}` : ""}`);
  }, [router, searchParams]);

  function resetPage() {
    setPage(1);
  }

  function clearFilters() {
    setStatus(DEFAULT_STATUS);
    setCity("");
    setInsurance("");
    setHasUpcoming(false);
    setMissingReturn(false);
    setCreatedThisMonth(false);
    setBirthdayThisMonth(false);
    setSort("name_asc");
    setPage(1);
  }

  const newMonthDelta =
    kpis.newLastMonth > 0
      ? Math.round(((kpis.newThisMonth - kpis.newLastMonth) / kpis.newLastMonth) * 100)
      : null;

  const filterProps = {
    status,
    onStatusChange: (value: PatientStatusFilter) => {
      resetPage();
      setStatus(value);
    },
    city,
    onCityChange: (value: string) => {
      resetPage();
      setCity(value);
    },
    insurance,
    onInsuranceChange: (value: string) => {
      resetPage();
      setInsurance(value);
    },
    hasUpcoming,
    onHasUpcomingChange: (value: boolean) => {
      resetPage();
      setHasUpcoming(value);
    },
    missingReturn,
    onMissingReturnChange: (value: boolean) => {
      resetPage();
      setMissingReturn(value);
    },
    createdThisMonth,
    onCreatedThisMonthChange: (value: boolean) => {
      resetPage();
      setCreatedThisMonth(value);
      if (value) setBirthdayThisMonth(false);
    },
    birthdayThisMonth,
    onBirthdayThisMonthChange: (value: boolean) => {
      resetPage();
      setBirthdayThisMonth(value);
      if (value) {
        setCreatedThisMonth(false);
        setStatus("ALL");
      }
    },
    sort,
    onSortChange: (value: PatientListSort) => {
      resetPage();
      setSort(value);
    },
    cities,
    insurances,
    onClear: clearFilters,
    canClear: extraFilterCount > 0,
  };

  if (loading) return <PageSkeleton />;

  return (
    <NivoraMainContent className="min-w-0 space-y-4">
      <PatientToolbar
        search={search}
        onSearchChange={(value) => {
          resetPage();
          setSearch(value);
        }}
        onCreate={() => {
          if (quota?.reached) {
            setLimitOpen(true);
            return;
          }
          setEditing(null);
          setFormOpen(true);
        }}
        canManage={canManage}
        total={total}
        quota={quota}
        filtersOpen={filtersOpen}
        onToggleFilters={() => setFiltersOpen((open) => !open)}
        extraFilterCount={extraFilterCount}
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total de pacientes"
          value={String(kpis.all)}
          hint={<span className="text-success">Ativos: {kpis.active}</span>}
          icon={Users}
          tone="primary"
          size="compact"
        />
        <StatCard
          label="Novos este mês"
          value={String(kpis.newThisMonth)}
          hint={
            <button
              type="button"
              className="text-left text-primary hover:underline"
              onClick={() => {
                setFiltersOpen(true);
                setStatus("ALL");
                setBirthdayThisMonth(false);
                setCreatedThisMonth(true);
                setSort("created_desc");
                setPage(1);
              }}
            >
              {newMonthDelta == null
                ? "Ver novos deste mês →"
                : `${newMonthDelta >= 0 ? "↑" : "↓"} ${Math.abs(newMonthDelta)}% vs mês passado`}
            </button>
          }
          icon={UserPlus}
          tone="info"
          size="compact"
        />
        <StatCard
          label="Pacientes ativos"
          value={String(kpis.active)}
          hint={
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => {
                setFiltersOpen(true);
                setBirthdayThisMonth(false);
                setCreatedThisMonth(false);
                setStatus("ACTIVE");
                setPage(1);
              }}
            >
              Ver ativos →
            </button>
          }
          icon={UserCheck}
          tone="info"
          size="compact"
        />
        <StatCard
          label="Alerta de retorno"
          value={String(kpis.returnAlert)}
          hint={
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => {
                setFiltersOpen(true);
                setBirthdayThisMonth(false);
                setCreatedThisMonth(false);
                setMissingReturn(true);
                setStatus("ALL");
                setPage(1);
              }}
            >
              Sem retorno agendado →
            </button>
          }
          icon={AlertCircle}
          tone="warning"
          size="compact"
        />
      </section>

      {filtersOpen ? (
        <div className="hidden lg:block">
          <PatientFilters {...filterProps} />
        </div>
      ) : null}

      <Sheet open={filtersOpen && !isDesktop} onOpenChange={setFiltersOpen}>
        <SheetContent
          side="right"
          className="w-[min(22rem,calc(100vw-1.5rem))] gap-0 overflow-y-auto overscroll-contain p-4 pt-12 sm:max-w-sm"
        >
          <SheetTitle className="pb-3 text-base">Filtros de pacientes</SheetTitle>
          <SheetDescription className="sr-only">
            Status, cidade, convênio, atalhos e ordenação.
          </SheetDescription>
          <PatientFilters {...filterProps} layout="stack" />
        </SheetContent>
      </Sheet>

      {search.trim() || extraFilterCount > 0 ? (
        <p className="text-xs text-muted-foreground">
          {total} resultado{total === 1 ? "" : "s"}
          {search.trim() ? ` para “${search.trim()}”` : ""}
        </p>
      ) : null}

      <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <PatientTable
            items={items}
            selectedId={selectedId}
            canManage={canManage}
            isFiltered={Boolean(search.trim()) || extraFilterCount > 0}
            page={page}
            total={total}
            totalPages={totalPages}
            onPageChange={setPage}
            onCreate={() => {
              if (quota?.reached) {
                setLimitOpen(true);
                return;
              }
              setEditing(null);
              setFormOpen(true);
            }}
            onSelect={selectPatient}
            onOpenChart={(patient) => router.push(`/app/patients/${patient.id}`)}
            onEdit={
              canManage
                ? (patient) => {
                    setEditing(patient);
                    setFormOpen(true);
                  }
                : undefined
            }
          />
        </div>
        {isDesktop && selectedId ? (
          <PatientListDetailPanel
            patient={selectedPatient}
            loading={panelLoading}
            canManage={canManage}
            onClose={closePanel}
            onEdit={
              canManage
                ? (patient) => {
                    setEditing(patient);
                    setFormOpen(true);
                  }
                : undefined
            }
          />
        ) : null}
      </div>

      <Sheet open={panelOpenMobile && !isDesktop} onOpenChange={setPanelOpenMobile}>
        <SheetContent
          side="right"
          className="w-[min(22rem,calc(100vw-1.5rem))] gap-0 overflow-hidden p-0 sm:max-w-md"
        >
          <SheetTitle className="sr-only">Detalhes do paciente</SheetTitle>
          <SheetDescription className="sr-only">Resumo cadastral e acesso ao prontuário.</SheetDescription>
          <PatientListDetailPanel
            patient={selectedPatient}
            loading={panelLoading}
            canManage={canManage}
            className="h-full border-0 shadow-none"
            onClose={closePanel}
            onEdit={
              canManage
                ? (patient) => {
                    setEditing(patient);
                    setFormOpen(true);
                  }
                : undefined
            }
          />
        </SheetContent>
      </Sheet>

      <PatientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        patient={editing}
        onLimitReached={() => setLimitOpen(true)}
        onSaved={(patient) => {
          setItems((prev) => {
            const exists = prev.some((item) => item.id === patient.id);
            if (exists) return prev.map((item) => (item.id === patient.id ? patient : item));
            return [patient, ...prev];
          });
          if (selectedId === patient.id) setSelectedPatient(patient);
          setTotal((prev) => (editing ? prev : prev + 1));
          void load();
          void getPatientListKpisAction().then((result) => {
            if (result.success) setKpis(result.data);
          });
        }}
      />
      <PatientLimitDialog open={limitOpen} onOpenChange={setLimitOpen} />
    </NivoraMainContent>
  );
}
