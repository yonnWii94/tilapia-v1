import { Button } from "@/components/ui/button";
import { TrendingUp } from "lucide-react";
import heroImage from "@/assets/hero-fishing-boat.jpg";
import { Link } from "react-router-dom";

const stats = [
  { label: "PÊCHEURS CONNECTÉS", value: "10,000+", trend: "+12%", trendColor: "text-success" },
  { label: "TONNAGE ANNUEL", value: "500k T", trend: "+5%", trendColor: "text-success" },
  { label: "ZONES COUVERTES", value: "14 Régions", badge: "100%", badgeColor: "text-success" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background">
      {/* Hero Content */}
      <div className="container mx-auto max-w-7xl px-4 py-8 lg:py-12">
        <div className="relative overflow-hidden rounded-3xl">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={heroImage}
              alt="Pirogue sénégalaise sur l'océan"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ocean-deep/95 via-ocean-deep/80 to-ocean-deep/40" />
          </div>

          {/* Content */}
          <div className="relative z-10 px-8 py-16 lg:px-16 lg:py-24">
            <div className="max-w-2xl">
              <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-white lg:text-5xl xl:text-6xl">
                TILAPIA L'Écosystème Halieutique Sénégalais,{" "}
                <span className="text-primary">Connecté et Intelligent</span>
              </h1>
              <p className="mb-8 text-lg text-white/80 lg:text-xl">
               Tilapia La première plateforme numérique intelligente dédiée à l'excellence, la sécurité et la durabilité de la pêche au Sénégal.
              </p>
              <div className="flex flex-wrap gap-4">

                <Button variant="hero" size="lg">
                <Link to={'/register'} >
                  S'inscrire comme Pêcheur
                </Link>
                </Button>
                <Link to={'/connexion'}>
                <Button variant="outline" size="lg">
                  Devenir Partenaire
                </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {stat.label}
              </p>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-foreground">{stat.value}</span>
                {stat.trend && (
                  <span className={`flex items-center gap-1 text-sm font-medium ${stat.trendColor}`}>
                    <TrendingUp className="h-3.5 w-3.5" />
                    {stat.trend}
                  </span>
                )}
                {stat.badge && (
                  <span className={`flex items-center gap-1 text-sm font-medium ${stat.badgeColor}`}>
                    ● {stat.badge}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
