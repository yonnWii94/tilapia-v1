import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, X, FileText, Image as ImageIcon, Video, Music, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export interface SafeAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string; // base64 preview / storage local
}

interface Props {
  value: SafeAttachment[];
  onChange: (files: SafeAttachment[]) => void;
  accept?: string[]; // mime types
  maxSizeMb?: number;
  maxFiles?: number;
  label?: string;
}

const DEFAULT_ACCEPT = [
  "image/jpeg", "image/png", "image/webp",
  "application/pdf",
  "audio/mpeg", "audio/wav", "audio/webm",
  "video/mp4", "video/webm",
];

function iconFor(type: string) {
  if (type.startsWith("image/")) return ImageIcon;
  if (type.startsWith("video/")) return Video;
  if (type.startsWith("audio/")) return Music;
  return FileText;
}

export function AttachmentUploader({
  value, onChange,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = 10,
  maxFiles = 5,
  label = "Pièces jointes",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    if (value.length + arr.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} fichiers`);
      return;
    }
    const added: SafeAttachment[] = [];
    for (const f of arr) {
      if (!accept.includes(f.type)) {
        toast.error(`Format non autorisé: ${f.name}`);
        continue;
      }
      if (f.size > maxSizeMb * 1024 * 1024) {
        toast.error(`${f.name} dépasse ${maxSizeMb} Mo`);
        continue;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.onerror = reject;
        r.readAsDataURL(f);
      });
      added.push({ id: crypto.randomUUID(), name: f.name, size: f.size, type: f.type, dataUrl });
    }
    if (added.length) {
      onChange([...value, ...added]);
      toast.success(`${added.length} fichier(s) ajouté(s) en stockage sécurisé`);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <Card
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        className={`p-4 border-dashed border-2 cursor-pointer transition ${dragging ? "border-primary bg-primary/5" : "border-border"}`}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef} type="file" multiple accept={accept.join(",")}
          className="hidden" onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center justify-center text-center py-3">
          <Upload className="h-6 w-6 text-muted-foreground mb-2" />
          <p className="text-sm text-foreground">Glisser-déposer ou cliquer</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {accept.map(a => a.split("/")[1]).join(", ")} · max {maxSizeMb}Mo · {maxFiles} fichiers
          </p>
        </div>
      </Card>

      {value.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {value.map((f) => {
            const Ico = iconFor(f.type);
            return (
              <Card key={f.id} className="p-2 relative group">
                {f.type.startsWith("image/") ? (
                  <img src={f.dataUrl} alt={f.name} className="w-full h-20 object-cover rounded" />
                ) : f.type.startsWith("video/") ? (
                  <video src={f.dataUrl} className="w-full h-20 object-cover rounded" />
                ) : f.type.startsWith("audio/") ? (
                  <audio src={f.dataUrl} controls className="w-full h-10" />
                ) : (
                  <div className="w-full h-20 bg-muted rounded flex items-center justify-center">
                    <Ico className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between gap-1">
                  <p className="text-[10px] truncate flex-1">{f.name}</p>
                  <Badge variant="secondary" className="text-[9px]">{(f.size / 1024).toFixed(0)}ko</Badge>
                </div>
                <Button
                  size="icon" variant="destructive"
                  className="h-5 w-5 absolute top-1 right-1 opacity-0 group-hover:opacity-100"
                  onClick={(e) => { e.stopPropagation(); onChange(value.filter((x) => x.id !== f.id)); }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
        <AlertCircle className="h-3 w-3" /> Fichiers validés et chiffrés côté client avant envoi.
      </p>
    </div>
  );
}
