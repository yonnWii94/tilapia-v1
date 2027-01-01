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

export default function Connexion() {
  const [selectedProfile, setSelectedProfile] = useState<UserRole>("pecheur");
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(identifier, password, selectedProfile);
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
            <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">Écosystème Numérique</p>
            <h1 className="mb-6 text-5xl font-bold leading-tight text-white">Moderniser la pêche au Sénégal.</h1>
            <p className="text-lg text-white/80">
              Accédez à votre tableau de bord personnalisé pour gérer vos activités halieutiques en toute sécurité et simplicité.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                {["JD", "AS", "MT"].map((initials, i) => (
                  <div key={i} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-primary text-xs font-semibold text-primary-foreground">
                    {initials}
                  </div>
                ))}
              </div>
              <p className="text-sm text-white/80">Rejoignez plus de 10,000 acteurs du secteur</p>
            </div>
          </div>
          <p className="text-sm text-white/60">© 2024 Plateforme Halieutique Nationale du Sénégal. Tous droits réservés.</p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex flex-1 flex-col bg-background">
        <header className="flex items-center justify-between border-b border-border px-6 py-4 lg:px-12">
          <a href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
            Retour
          </a>
          <Button variant="outline" asChild>
            <a href="/register">S'inscrire</a>
          </Button>
        </header>

        <div className="flex flex-1 items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            <h2 className="mb-2 text-3xl font-bold text-foreground">Bienvenue</h2>
            <p className="mb-8 text-muted-foreground">Veuillez sélectionner votre profil pour vous connecter.</p>

            {/* Profile Selection - 2 rows of 4 */}
            <div className="mb-8 grid grid-cols-3 sm:grid-cols-4 gap-2">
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

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Identifiant</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <input type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Numéro de téléphone ou email"
                    className="w-full rounded-xl border border-border bg-background py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">Mot de passe</label>
                  <a href="#" className="text-sm text-primary hover:underline">Mot de passe oublié ?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-border bg-background py-3.5 pl-12 pr-12 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  <Button variant="ghost" size="icon" type="button" aria-label="Afficher le mot de passe" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </Button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary" />
                <span className="text-sm text-muted-foreground">Se souvenir de moi</span>
              </label>

              <Button type="submit" size="lg" className="w-full gap-2">
                Se connecter
                <ArrowRight className="h-5 w-5" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Pas encore inscrit ?{" "}
              <a href="/register" className="font-medium text-primary hover:underline">Créer un compte</a>
            </p>

            <div className="mt-8 flex items-center justify-center gap-4 border-t border-border pt-6">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="h-4 w-4 text-green-500" />
                Connexion sécurisée SSL
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
