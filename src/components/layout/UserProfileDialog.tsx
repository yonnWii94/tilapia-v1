import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth, type UserRole } from "@/contexts/AuthContext";
import { useNavigationMode } from "@/contexts/NavigationModeContext";
import { modulesForRole } from "@/data/navModules";
import { toast } from "sonner";
import { UserCircle2, LogOut, Settings2, Camera } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cropAndCompressAvatar } from "@/lib/avatar";

const ROLES: { id: UserRole; label: string }[] = [
  { id: "pecheur", label: "Pêcheur" },
  { id: "mareyeur", label: "Mareyeur" },
  { id: "chef_quai", label: "Chef de quai" },
  { id: "expert", label: "Expert / Chercheur" },
  { id: "usine", label: "Usine / Transformation" },
  { id: "hotel", label: "Hôtel / Restaurant" },
  { id: "marches", label: "Marché" },
  { id: "entreprise", label: "Entreprise / Fournisseur" },
  { id: "erp", label: "Administration / ERP" },
];

const STATUSES = ["🟢 En ligne", "🌊 En mer", "⚓ Au port", "🏭 En production", "🚛 En livraison", "☕ Pause", "🔴 Indisponible"];

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function UserProfileDialog({ open, onOpenChange }: Props) {
  const { user, updateProfile, switchRole, logout } = useAuth();
  const { setEnabledModuleIds } = useNavigationMode();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState<UserRole>("pecheur");
  const [avatar, setAvatar] = useState<string | undefined>();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user && open) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
      setCompany(user.company || "");
      setStatus(user.status || "🟢 En ligne");
      setBio(user.bio || "");
      setRole(user.role);
      setAvatar(user.avatar);
    }
  }, [user, open]);

  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith("image/")) { toast.error("Fichier image requis"); return; }
    if (f.size > 8 * 1024 * 1024) { toast.error("Image > 8 Mo"); return; }
    try {
      const dataUrl = await cropAndCompressAvatar(f, 256, 0.82);
      const kb = Math.round((dataUrl.length * 0.75) / 1024);
      setAvatar(dataUrl);
      updateProfile({ avatar: dataUrl });
      toast.success(`Photo recadrée et compressée (~${kb} Ko) — enregistrée`);
    } catch {
      toast.error("Impossible de traiter cette image");
    } finally {
      e.target.value = "";
    }
  };

  if (!user) return null;

  const save = () => {
    const roleChanged = role !== user.role;
    updateProfile({ name, email, phone, company, status, bio });
    if (roleChanged) {
      switchRole(role);
      const ids = modulesForRole(role).map((m) => m.id);
      setEnabledModuleIds(ids);
      toast.success(`Profil mis à jour · ${ids.length} modules recalculés pour "${ROLES.find(r => r.id === role)?.label}"`);
    } else {
      toast.success("Profil mis à jour");
    }
    onOpenChange(false);
  };

  const handleLogout = () => {
    onOpenChange(false);
    logout();
    navigate("/connexion");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCircle2 className="h-5 w-5 text-primary" />
            Mon profil
          </DialogTitle>
          <DialogDescription>
            Modifiez vos informations, votre statut et votre rôle. Les modules du menu seront recalculés automatiquement.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40">
          <div className="relative">
            <Avatar className="h-16 w-16">
              {avatar && <AvatarImage src={avatar} alt={name} />}
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-bold">
                {name.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow hover:scale-105 transition"
              title="Changer la photo"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onAvatar} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold truncate">{name || "Sans nom"}</p>
            <p className="text-xs text-muted-foreground truncate">{status}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Cliquez sur l'appareil photo pour changer l'avatar</p>
          </div>
        </div>

        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="p-name">Nom</Label>
              <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="p-company">Entreprise</Label>
              <Input id="p-company" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="p-email">Email</Label>
              <Input id="p-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="p-phone">Téléphone</Label>
              <Input id="p-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Statut</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Rôle / Profil</Label>
            <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground mt-1">
              Changer de rôle recalcule automatiquement les modules disponibles.
            </p>
          </div>

          <div>
            <Label htmlFor="p-bio">Bio / Notes</Label>
            <Textarea id="p-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Présentation courte, spécialités, zones de pêche…" />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => { onOpenChange(false); navigate("/parametres-navigation"); }} className="gap-2">
            <Settings2 className="h-4 w-4" /> Paramètres avancés
          </Button>
          <Button variant="ghost" onClick={handleLogout} className="gap-2 text-destructive hover:text-destructive">
            <LogOut className="h-4 w-4" /> Déconnexion
          </Button>
          <Button onClick={save}>Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
