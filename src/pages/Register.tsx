import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth, profileHome, type UserRole } from "@/contexts/AuthContext";
import heroImage from "@/assets/hero-fishing-boat.jpg";
import {
  Anchor,
  Ship,
  Building2,
  BarChart3,
  Factory,
  Hotel,
  Store,
  Briefcase,
  User,
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  ChevronLeft,
  Fish, ShoppingBag, Truck,
} from "lucide-react";

const profiles = [
  { id: "transporteur" as UserRole, label: "Transporteur", icon: Truck, description: "Livraisons" },
  { id: "vendeur" as UserRole, label: "Vendeur", icon: Store, description: "Commerce" },
  { id: "admin_central" as UserRole, label: "Admin centrale", icon: Shield, description: "Données locales" },
  { id: "pecheur" as UserRole, label: "Pêcheur / Armateur", icon: Ship, description: "Flotte et captures" },
  { id: "mareyeur" as UserRole, label: "Mareyeur", icon: Building2, description: "Grossiste" },
  { id: "chef_quai" as UserRole, label: "Chef Quai", icon: Anchor, description: "Port" },
  { id: "expert" as UserRole, label: "Expert", icon: BarChart3, description: "Analyste" },
  { id: "usine" as UserRole, label: "Usine", icon: Factory, description: "Industrie" },
  { id: "hotel" as UserRole, label: "Hôtel/Rest.", icon: Hotel, description: "B2B" },
  { id: "marches" as UserRole, label: "Marchés", icon: Store, description: "Distribution" },
  { id: "entreprise" as UserRole, label: "Entreprise", icon: Briefcase, description: "Partenaire" },
  { id: "erp" as UserRole, label: "ERP", icon: Fish, description: "Gestion" },
  { id: "client" as UserRole, label: "Client", icon: ShoppingBag, description: "Acheteur" },
];

export default function Register() {
  const [selectedProfile, setSelectedProfile] = useState<UserRole>("pecheur");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = register({ name, email, phone, password, role: selectedProfile, company });
    if (success) navigate(profileHome(selectedProfile));
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Hero */}
      <div className="relative hidden w-1/2 lg:block">
        <img src={heroImage} alt="Pirogue sénégalaise" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-ocean-deep/90 via-ocean-deep/70 to-ocean-deep/50" />
        <div className="absolute inset-0 flex flex-col justify-between p-12">
          <a href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Anchor className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-white">Plateforme Halieutique SN</span>
          </a>
          <div className="max-w-lg">
            <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">Rejoignez-nous</p>
            <h1 className="mb-6 text-5xl font-bold leading-tight text-white">
              Créez votre compte professionnel.
            </h1>
            <p className="text-lg text-white/80">
              Rejoignez plus de 10,000 acteurs du secteur halieutique sénégalais sur la plateforme numérique de référence.
            </p>
          </div>
          <p className="text-sm text-white/60">© 2024 Plateforme Halieutique Nationale du Sénégal.</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex flex-1 flex-col bg-background">
        <header className="flex items-center justify-between border-b border-border px-6 py-4 lg:px-12">
          <a href="/connexion" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
            Connexion
          </a>
        </header>

        <div className="flex flex-1 items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-lg">
            <h2 className="mb-2 text-3xl font-bold text-foreground">Inscription</h2>
            <p className="mb-6 text-muted-foreground">Sélectionnez votre profil et créez votre compte.</p>

            {/* Profile Selection */}
            <div className="mb-6 grid grid-cols-3 sm:grid-cols-4 gap-2">
              {profiles.map((profile) => (
                <Button variant="outline" type="button"
                  key={profile.id}
                  onClick={() => setSelectedProfile(profile.id)}
                  className={`flex flex-col items-center gap-1.5 h-auto min-h-24 whitespace-normal rounded-lg border-2 p-2 transition-all ${
                    selectedProfile === profile.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground"
                  }`}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    selectedProfile === profile.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}>
                    <profile.icon className="h-5 w-5" />
                  </div>
                  <span className={`text-[10px] font-medium ${
                    selectedProfile === profile.id ? "text-foreground" : "text-muted-foreground"
                  }`}>
                    {profile.label}
                  </span>
                </Button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Nom complet</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom"
                      className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Entreprise / Structure</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Optionnel"
                      className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.sn"
                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Téléphone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+221 7X XXX XX XX"
                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-12 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" required />
                  <Button variant="ghost" size="icon" type="button" aria-label="Afficher le mot de passe" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full gap-2">
                Créer mon compte
                <ArrowRight className="h-5 w-5" />
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Déjà inscrit ?{" "}
              <a href="/connexion" className="font-medium text-primary hover:underline">Se connecter</a>
            </p>

            <div className="mt-6 flex items-center justify-center gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="h-4 w-4 text-green-500" />
                Inscription sécurisée SSL
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
