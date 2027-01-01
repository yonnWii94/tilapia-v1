import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  GraduationCap,
  Users,
  Clock,
  MapPin,
  Award,
  TrendingUp,
} from "lucide-react";

interface FormationItem {
  id: string;
  title: string;
  description: string;
  category: string;
  region: string;
  duration: string;
  level: "debutant" | "intermediaire" | "avance";
  participants: number;
  maxParticipants: number;
  instructor: string;
  status: "active" | "planifiee" | "terminee";
  certificationId?: string;
}

const initialFormations: FormationItem[] = [
  {
    id: "1", title: "Techniques de Pêche à la Senne", description: "Maîtrisez les techniques traditionnelles de pêche à la senne tournante utilisées sur les côtes sénégalaises.",
    category: "peche", region: "Dakar - Soumbédioune", duration: "40 heures", level: "debutant",
    participants: 24, maxParticipants: 30, instructor: "Ibrahima Diop", status: "active",
  },
  {
    id: "2", title: "Conservation et Chaîne du Froid", description: "Apprenez les bonnes pratiques de conservation pour maintenir la fraîcheur des produits halieutiques.",
    category: "transformation", region: "Saint-Louis - Guet Ndar", duration: "25 heures", level: "intermediaire",
    participants: 18, maxParticipants: 25, instructor: "Fatou Ndiaye", status: "active",
  },
  {
    id: "3", title: "Navigation GPS et Cartographie Marine", description: "Formation complète sur l'utilisation du GPS, des cartes marines et des sondeurs de pêche.",
    category: "navigation", region: "Mbour - Joal-Fadiouth", duration: "35 heures", level: "intermediaire",
    participants: 15, maxParticipants: 20, instructor: "Moussa Fall", status: "planifiee",
  },
  {
    id: "4", title: "Gestion Financière pour Mareyeurs", description: "Comptabilité simplifiée, gestion de trésorerie et accès au micro-crédit pour les professionnels du poisson.",
    category: "gestion", region: "Kaolack", duration: "20 heures", level: "debutant",
    participants: 30, maxParticipants: 30, instructor: "Aminata Sow", status: "terminee",
  },
  {
    id: "5", title: "Aquaculture en Milieu Estuarien", description: "Élevage de crevettes et tilapia dans les bolongs de Casamance avec techniques respectueuses de l'environnement.",
    category: "aquaculture", region: "Ziguinchor - Casamance", duration: "50 heures", level: "avance",
    participants: 12, maxParticipants: 15, instructor: "Dr. Amadou Ba", status: "active",
  },
  {
    id: "6", title: "Transformation du Poisson Séché (Kétiakh)", description: "Techniques traditionnelles améliorées de séchage, fumage et fermentation du poisson au Sénégal.",
    category: "transformation", region: "Cayar", duration: "30 heures", level: "debutant",
    participants: 22, maxParticipants: 25, instructor: "Awa Mbaye", status: "active",
  },
];

const categories: Record<string, string> = {
  peche: "Pêche", transformation: "Transformation", navigation: "Navigation",
  gestion: "Gestion", aquaculture: "Aquaculture", securite: "Sécurité",
};

const levels: Record<string, { label: string; color: string }> = {
  debutant: { label: "Débutant", color: "bg-green-100 text-green-700" },
  intermediaire: { label: "Intermédiaire", color: "bg-amber-100 text-amber-700" },
  avance: { label: "Avancé", color: "bg-red-100 text-red-700" },
};

const statuses: Record<string, { label: string; color: string }> = {
  active: { label: "Active", color: "bg-emerald-100 text-emerald-700" },
  planifiee: { label: "Planifiée", color: "bg-blue-100 text-blue-700" },
  terminee: { label: "Terminée", color: "bg-gray-100 text-gray-600" },
};

const emptyForm: Omit<FormationItem, "id"> = {
  title: "", description: "", category: "peche", region: "", duration: "",
  level: "debutant", participants: 0, maxParticipants: 30, instructor: "", status: "planifiee",
};

export default function FormationCRUD() {
  const [formations, setFormations] = useState<FormationItem[]>(initialFormations);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = formations.filter((f) => {
    const matchSearch = f.title.toLowerCase().includes(search.toLowerCase()) || f.region.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "all" || f.category === filterCategory;
    return matchSearch && matchCat;
  });

  const handleSave = () => {
    if (!form.title) return;
    if (editingId) {
      setFormations((prev) => prev.map((f) => (f.id === editingId ? { ...form, id: editingId } : f)));
    } else {
      setFormations((prev) => [...prev, { ...form, id: Date.now().toString() }]);
    }
    setIsDialogOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleEdit = (f: FormationItem) => {
    setEditingId(f.id);
    setForm(f);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setFormations((prev) => prev.filter((f) => f.id !== id));
  };

  const totalApprenants = formations.reduce((acc, f) => acc + f.participants, 0);

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestion des Formations</h1>
          <p className="text-muted-foreground">Créez et gérez les programmes de formation halieutique</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setEditingId(null); setForm(emptyForm); } }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Nouvelle Formation</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Modifier la Formation" : "Créer une Formation"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div><Label>Titre</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex: Techniques de Pêche à la Ligne" /></div>
              <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description de la formation..." /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Catégorie</Label><Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(categories).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Niveau</Label><Select value={form.level} onValueChange={(v: any) => setForm({ ...form, level: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="debutant">Débutant</SelectItem><SelectItem value="intermediaire">Intermédiaire</SelectItem><SelectItem value="avance">Avancé</SelectItem></SelectContent></Select></div>
              </div>
              <div><Label>Région</Label><Input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} placeholder="Ex: Dakar - Soumbédioune" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Durée</Label><Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="Ex: 40 heures" /></div>
                <div><Label>Places max</Label><Input type="number" value={form.maxParticipants} onChange={(e) => setForm({ ...form, maxParticipants: parseInt(e.target.value) || 0 })} /></div>
              </div>
              <div><Label>Formateur</Label><Input value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} placeholder="Ex: Ibrahima Diop" /></div>
              <div><Label>Statut</Label><Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="planifiee">Planifiée</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="terminee">Terminée</SelectItem></SelectContent></Select></div>
              <Button onClick={handleSave} className="w-full">{editingId ? "Mettre à jour" : "Créer la Formation"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center"><GraduationCap className="h-5 w-5 text-primary" /></div><div><p className="text-2xl font-bold">{formations.length}</p><p className="text-xs text-muted-foreground">Formations</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center"><Users className="h-5 w-5 text-emerald-600" /></div><div><p className="text-2xl font-bold">{totalApprenants}</p><p className="text-xs text-muted-foreground">Apprenants</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center"><Award className="h-5 w-5 text-amber-600" /></div><div><p className="text-2xl font-bold">{formations.filter(f => f.status === "active").length}</p><p className="text-xs text-muted-foreground">En cours</p></div></CardContent></Card>
        <Card><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center"><TrendingUp className="h-5 w-5 text-blue-600" /></div><div><p className="text-2xl font-bold">87%</p><p className="text-xs text-muted-foreground">Taux réussite</p></div></CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher une formation..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Catégorie" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes</SelectItem>
            {Object.entries(categories).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Formations list */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((f) => (
          <Card key={f.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex gap-2">
                  <Badge className={levels[f.level].color + " border-0 text-xs"}>{levels[f.level].label}</Badge>
                  <Badge className={statuses[f.status].color + " border-0 text-xs"}>{statuses[f.status].label}</Badge>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(f)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(f.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{f.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{f.region}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{f.duration}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{f.participants}/{f.maxParticipants}</span>
                <span className="flex items-center gap-1"><GraduationCap className="h-3 w-3" />{f.instructor}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div className="bg-primary rounded-full h-1.5 transition-all" style={{ width: `${(f.participants / f.maxParticipants) * 100}%` }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
