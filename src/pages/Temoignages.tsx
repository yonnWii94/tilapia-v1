import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp, Shield, Play, Quote, Share2 } from "lucide-react";
import { impactStats, regions, successStories, featuredQuote } from "@/data/temoignages";

const iconMap = {
  users: Users,
  "trending-up": TrendingUp,
  shield: Shield,
};

const regionColors: Record<string, string> = {
  kayar: "bg-primary text-primary-foreground",
  "saint-louis": "bg-accent text-white",
  casamance: "bg-green-600 text-white",
  mbour: "bg-orange-500 text-white",
  joal: "bg-purple-600 text-white",
};

const Temoignages = () => {
  const [selectedRegion, setSelectedRegion] = useState("all");

  const filteredStories = selectedRegion === "all" 
    ? successStories 
    : successStories.filter(story => story.region === selectedRegion);

  return (
    <div className="min-h-screen bg-white">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-muted/30 to-white py-16">
          <div className="container max-w-6xl px-4">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              {/* Video Thumbnail */}
              <div className="relative overflow-hidden rounded-xl shadow-lg">
                <img
                  src="/placeholder.svg"
                  alt="Pêcheur sénégalais"
                  className="aspect-video w-full object-cover"
                />
                <button className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-lg">
                    <Play className="h-6 w-6 text-primary-foreground" fill="currentColor" />
                  </div>
                </button>
              </div>

              {/* Content */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                    Impact Social & Humain
                  </p>
                  <h1 className="text-4xl font-bold text-foreground lg:text-5xl">
                    Vies Transformées,{" "}
                    <span className="text-primary">Impact Réel</span>
                  </h1>
                </div>
                <p className="text-lg text-muted-foreground">
                  Découvrez comment notre plateforme renforce les communautés de pêcheurs, 
                  de la pointe de Saint-Louis jusqu'aux rives de la Casamance.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="hero" size="lg">
                    Voir les témoignages
                  </Button>
                  <Button variant="outline" size="lg">
                    Nos Chiffres
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Impact Stats */}
        <section className="border-y border-border/50 bg-white py-8">
          <div className="container max-w-6xl px-4">
            <div className="grid gap-6 md:grid-cols-3">
              {impactStats.map((stat) => {
                const Icon = iconMap[stat.icon];
                return (
                  <Card key={stat.id} className="border-2 border-border/50 shadow-sm">
                    <CardContent className="flex items-start gap-4 p-6">
                      <div className="rounded-full bg-primary/10 p-2">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium uppercase tracking-wider text-primary">
                          {stat.label}
                        </p>
                        <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                        <p className="text-sm text-muted-foreground">{stat.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Success Stories */}
        <section className="bg-white py-16">
          <div className="container max-w-6xl px-4">
            <h2 className="mb-8 text-2xl font-bold text-foreground">
              Histoires de Réussite Locales
            </h2>

            {/* Region Filter */}
            <div className="mb-8 flex flex-wrap gap-2">
              {regions.map((region) => (
                <Button
                  key={region.id}
                  variant={selectedRegion === region.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedRegion(region.id)}
                  className="rounded-full"
                >
                  {region.label}
                </Button>
              ))}
            </div>

            {/* Stories Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredStories.map((story) => (
                <Card key={story.id} className="overflow-hidden border-0 shadow-md">
                  <div className="relative">
                    <img
                      src={story.image}
                      alt={story.name}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <Badge 
                      className={`absolute left-3 top-3 ${regionColors[story.region]}`}
                    >
                      {story.region.charAt(0).toUpperCase() + story.region.slice(1).replace("-", " ")}
                    </Badge>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="text-lg font-bold text-foreground">{story.name}</h3>
                    <p className="mb-4 text-sm text-primary">{story.role}</p>
                    
                    <div className="mb-4 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase text-primary">Le Défi</p>
                        <p className="text-sm italic text-muted-foreground">
                          "{story.challenge}"
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase text-primary">L'Impact</p>
                        <p className="text-sm font-medium text-foreground">{story.impact}</p>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground">{story.testimonial}</p>
                  </CardContent>
                </Card>
              ))}

              {/* Featured Quote Card */}
              <Card className="flex flex-col justify-center bg-primary p-6 text-primary-foreground">
                <Quote className="mb-4 h-10 w-10 opacity-50" />
                <blockquote className="mb-6 text-xl font-medium italic leading-relaxed">
                  "{featuredQuote.text}"
                </blockquote>
                <p className="text-sm opacity-80">— {featuredQuote.author}</p>
                <Button 
                  variant="outline" 
                  className="mt-6 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  Partager Mon Histoire
                </Button>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-foreground py-16 text-primary-foreground">
          <div className="container max-w-6xl px-4">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="mb-4 text-3xl font-bold">
                  Prêt à transformer votre activité ?
                </h2>
                <p className="text-lg opacity-80">
                  Rejoignez plus de 5,000 pêcheurs qui utilisent déjà Halieutique Sénégal 
                  pour améliorer leur sécurité et leurs revenus.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" className="bg-primary hover:bg-primary/90">
                  Commencer maintenant
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-primary-foreground/30 bg-transparent hover:bg-primary-foreground/10"
                >
                  En savoir plus
                </Button>
              </div>
            </div>
          </div>
        </section>
    </div>
  );
};

export default Temoignages;
