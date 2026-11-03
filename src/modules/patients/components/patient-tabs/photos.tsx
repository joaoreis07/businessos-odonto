"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Camera, ChevronLeft, ChevronRight, Folder, FolderPlus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createPatientPhotoFolderAction,
  deletePatientAttachmentAction,
  listPatientAttachmentsAction,
  listPatientPhotoFoldersAction,
  uploadPatientAttachmentAction,
} from "@/modules/clinical-records/actions/clinical-record.actions";
import type { ClinicalAttachmentDTO } from "@/modules/clinical-records/dto/clinical-record.dto";
import type { PatientPhotoFolderDTO } from "@/modules/clinical-records/services/patient-photo-folder.service";
import { filterPhotosByFolder, PHOTO_MAX_BYTES } from "@/modules/clinical-records/utils/patient-photo.utils";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { EmptyState } from "@/ui";
import type { PatientClientDTO } from "../../dto/patient.dto";

export function PatientPhotosTab({
  patient,
  canManage,
}: {
  patient: PatientClientDTO;
  canManage: boolean;
}) {
  const [photos, setPhotos] = useState<ClinicalAttachmentDTO[]>([]);
  const [folders, setFolders] = useState<PatientPhotoFolderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [folderOpen, setFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraSupported, setCameraSupported] = useState(false);
  const [pending, start] = useTransition();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    const [attachments, folderList] = await Promise.all([
      listPatientAttachmentsAction({ patientId: patient.id }),
      listPatientPhotoFoldersAction({ patientId: patient.id }),
    ]);
    if (!attachments.success || !folderList.success) {
      const err = !attachments.success
        ? attachments.error
        : !folderList.success
          ? folderList.error
          : "Não foi possível carregar as fotos.";
      setLoadError(err);
      setLoading(false);
      return;
    }
    setPhotos(attachments.data.filter((row) => row.category === "photo"));
    setFolders(folderList.data);
    setLoading(false);
  }, [patient.id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setCameraSupported(
      typeof navigator !== "undefined" &&
        Boolean(navigator.mediaDevices?.getUserMedia),
    );
  }, []);

  useEffect(() => {
    if (!cameraOpen) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      return;
    }
    let cancelled = false;
    void navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          void video.play();
        }
      })
      .catch(() => {
        toast.error("Não foi possível acessar a câmera deste dispositivo.");
        setCameraOpen(false);
      });
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [cameraOpen]);

  async function createFolder() {
    const name = folderName.trim();
    if (!name) {
      toast.error("Informe o nome da pasta.");
      return;
    }
    start(async () => {
      const result = await createPatientPhotoFolderAction({ patientId: patient.id, name });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Pasta criada");
      setFolderOpen(false);
      setFolderName("");
      if (result.data) setActiveFolderId(result.data.id);
      await load();
    });
  }

  function uploadFile(file: File) {
    if (file.size > PHOTO_MAX_BYTES) {
      toast.error("A imagem deve ter no máximo 10 MB.");
      return;
    }
    start(async () => {
      const form = new FormData();
      form.set("patientId", patient.id);
      form.set("category", "photo");
      form.set("type", "OTHER");
      form.set("file", file);
      form.set("title", file.name);
      if (activeFolderId) form.set("photoFolderId", activeFolderId);
      const result = await uploadPatientAttachmentAction(form);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Foto enviada");
      await load();
    });
  }

  function onPickFile() {
    if (!canManage || pending) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) uploadFile(file);
    };
    input.click();
  }

  function captureFromCamera() {
    const video = videoRef.current;
    if (!video || !canManage) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          toast.error("Não foi possível capturar a imagem.");
          return;
        }
        const file = new File([blob], `intraoral-${Date.now()}.jpg`, { type: "image/jpeg" });
        setCameraOpen(false);
        uploadFile(file);
      },
      "image/jpeg",
      0.92,
    );
  }

  function removePhoto(id: string) {
    start(async () => {
      const result = await deletePatientAttachmentAction({ id });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Foto removida");
      await load();
    });
  }

  const visible = filterPhotosByFolder(photos, activeFolderId);

  return (
    <div className="relative mx-auto flex min-w-0 max-w-[1600px] gap-0">
      {sidebarOpen ? (
        <aside className="relative w-full max-w-[260px] shrink-0 rounded-l-[14px] border border-r-0 border-[var(--card-border-warm)] bg-white p-4">
          <p className="text-base font-bold text-foreground">Pastas</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full gap-2 font-bold"
            disabled={!canManage || pending}
            onClick={() => setFolderOpen(true)}
          >
            <FolderPlus className="size-4 shrink-0 text-primary" aria-hidden />
            Nova Pasta
          </Button>
          <ul className="mt-4 space-y-1 text-sm">
            <li>
              <button
                type="button"
                className={`flex w-full items-center gap-2 rounded-md border px-2 py-2.5 text-left font-medium transition-colors ${
                  activeFolderId === null
                    ? "border-primary bg-[var(--primary-tint)] text-primary"
                    : "border-transparent text-foreground hover:bg-muted"
                }`}
                onClick={() => setActiveFolderId(null)}
              >
                <Folder className="size-4 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate">Todas as Fotos e Pastas</span>
                <span className="shrink-0 tabular-nums text-muted-foreground">({photos.length})</span>
              </button>
            </li>
            {folders.map((folder) => (
              <li key={folder.id}>
                <button
                  type="button"
                  className={`flex w-full items-center gap-2 rounded-md border px-2 py-2.5 text-left font-medium transition-colors ${
                    activeFolderId === folder.id
                      ? "border-primary bg-[var(--primary-tint)] text-primary"
                      : "border-transparent text-foreground hover:bg-muted"
                  }`}
                  onClick={() => setActiveFolderId(folder.id)}
                >
                  <Folder className="size-4 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{folder.name}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">({folder.photoCount})</span>
                </button>
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute -right-3 top-1/2 z-10 size-8 -translate-y-1/2 rounded-full border border-[var(--card-border-warm)] bg-white shadow-sm"
            aria-label="Recolher pastas"
            onClick={() => setSidebarOpen(false)}
          >
            <ChevronLeft className="size-4" />
          </Button>
        </aside>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="mr-2 size-10 shrink-0 self-start"
          aria-label="Expandir pastas"
          onClick={() => setSidebarOpen(true)}
        >
          <ChevronRight className="size-4" />
        </Button>
      )}

      <div className="min-w-0 flex-1 rounded-r-[14px] border border-[var(--card-border-warm)] bg-[#fafafa] p-4 md:rounded-[14px] md:border md:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="gap-2 border-primary/40 font-bold text-primary hover:bg-[var(--primary-tint)]"
            disabled={!canManage || !cameraSupported || pending}
            title={
              cameraSupported
                ? "Capturar imagem pela câmera do dispositivo"
                : "Câmera indisponível neste navegador"
            }
            onClick={() => setCameraOpen(true)}
          >
            <Camera className="size-4 shrink-0" aria-hidden />
            Câmera Intraoral
          </Button>
          <Button
            type="button"
            className="gap-2 font-bold"
            disabled={!canManage || pending}
            onClick={onPickFile}
          >
            <Plus className="size-4 shrink-0" aria-hidden />
            Adicionar Foto
          </Button>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Carregando fotos…</p>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-destructive">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => void load()}>
              Tentar novamente
            </Button>
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            illustration="fotos"
            title="Nenhuma foto adicionada"
            description="Adicione fotos, exames ou radiografias para visualizá-los aqui."
          />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((photo) => (
              <li
                key={photo.id}
                className="group relative overflow-hidden rounded-[12px] border border-[var(--card-border-warm)] bg-white"
              >
                {photo.fileKey ? (
                  <img
                    src={`/api/files/${photo.id}`}
                    alt={photo.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="grid aspect-[4/3] place-items-center bg-muted text-xs text-muted-foreground">
                    Sem preview
                  </div>
                )}
                <p className="truncate px-2 py-2 text-xs text-muted-foreground">
                  {photo.fileName ?? photo.title}
                </p>
                {canManage ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute right-2 top-2 size-8 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                    aria-label="Excluir foto"
                    disabled={pending}
                    onClick={() => removePhoto(photo.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={folderOpen} onOpenChange={setFolderOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nova pasta</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="folder-name">Nome</Label>
            <Input
              id="folder-name"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Ex.: Pré-operatório"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setFolderOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" disabled={pending} onClick={createFolder}>
              Criar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={cameraOpen} onOpenChange={setCameraOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Câmera intraoral</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Posicione a câmera e capture. A imagem será enviada como anexo clínico deste paciente.
          </p>
          <div className="overflow-hidden rounded-lg border border-border bg-black">
            <video ref={videoRef} className="aspect-video w-full object-cover" playsInline muted />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setCameraOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" disabled={pending} onClick={captureFromCamera}>
              Capturar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
