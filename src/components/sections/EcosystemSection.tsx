import fishermanImg from "@/assets/actor-fisherman.jpg";
import mareyeurImg from "@/assets/actor-mareyeur.jpg";
import usineImg from "@/assets/actor-usine.jpg";
import expertImg from "@/assets/actor-expert.jpg";

const actors = [
  {
    image: fishermanImg,
    title: "Pêcheurs Artisans",
    description: "Le cœur battant de notre secteur, connectés et sécurisés.",
    gradient: "from-primary/80 to-primary/40",
  },
  {
    image: mareyeurImg,
    title: "Mareyeurs",
    description: "Optimisez votre logistique et vos flux commerciaux.",
    gradient: "from-accent/80 to-accent/40",
  },
  {
    image: usineImg,
    title: "Usiniers",
    description: "Garantissez la qualité et le respect des normes internationales.",
    gradient: "from-ocean-deep/80 to-ocean-deep/40",
  },
  {
    image: expertImg,
    title: "Experts & Instituts",
    description: "Analyse de données pour une gestion durable des stocks.",
    gradient: "from-coral/80 to-coral/40",
  },
];

export function EcosystemSection() {
  return (
    <section className="bg-background py-20" id="acteurs">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground lg:text-4xl">
            Un Écosystème Inclusif
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Chaque acteur joue un rôle crucial dans la chaîne de valeur halieutique du Sénégal.
          </p>
        </div>

        {/* Actors Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {actors.map((actor) => (
            <div
              key={actor.title}
              className="group relative overflow-hidden rounded-2xl shadow-card transition-all hover:-translate-y-1 hover:shadow-card-hover"
            >
              {/* Image */}
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={actor.image}
                  alt={actor.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-t ${actor.gradient} to-transparent`}
              />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="mb-1 text-xl font-bold text-white">{actor.title}</h3>
                <p className="text-sm text-white/80">{actor.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
