import { CheckCircle, BarChart3, Shield } from "lucide-react";

const features = [
  {
    icon: CheckCircle,
    title: "Traçabilité Totale",
    description:
      "Suivez vos produits de la capture en haute mer jusqu'à l'assiette du consommateur avec une transparence blockchain.",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    icon: BarChart3,
    title: "Prix Équitables (IA)",
    description:
      "Algorithmes prédictifs pour garantir les meilleurs prix du marché en temps réel, évitant les pertes et maximisant les revenus.",
    iconBg: "bg-coral/10",
    iconColor: "text-coral",
  },
  {
    icon: Shield,
    title: "Sécurité Intégrée",
    description:
      "Systèmes de géolocalisation d'urgence et alertes météo en temps réel pour protéger la vie de nos pêcheurs artisans.",
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
  },
];

export function FeaturesSection() {
  return (
    <section className="bg-ocean-surface py-20" id="services">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-coral">
            Innovation Technologique
          </p>
          <h2 className="mb-4 text-3xl font-bold text-foreground lg:text-4xl">
            Au service de la mer et de ceux qui la vivent
          </h2>
          <p className="text-lg text-muted-foreground">
            Notre technologie transforme le secteur halieutique sénégalais en apportant transparence, sécurité et efficacité économique.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-border bg-card p-8 shadow-card transition-all hover:-translate-y-1 hover:shadow-card-hover"
            >
              <div
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${feature.iconBg}`}
              >
                <feature.icon className={`h-6 w-6 ${feature.iconColor}`} />
              </div>
              <h3 className="mb-3 text-xl font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
