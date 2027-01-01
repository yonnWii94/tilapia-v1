import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { toast } from "sonner";
import {
  Search,
  Grid3X3,
  Cog,
  Anchor,
  Navigation,
  Shield,
  Star,
  ShoppingCart,
  CreditCard,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Wrench,
  History,
  Info,
  Package,
  Heart,
} from "lucide-react";
import { equipmentCategories, maintenanceReminders, bankPartners } from "@/data/equipment";
import { Link } from "react-router-dom";

import equipMotorImg from "@/assets/equip-motor.jpg";
import equipFiletImg from "@/assets/equip-filet.jpg";
import equipGpsImg from "@/assets/equip-gps.jpg";
import equipGiletImg from "@/assets/equip-gilet.jpg";

interface Equipment {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  priceUnit: string;
  monthlyPrice?: number;
  image: string;
  rating: number;
  inStock: boolean;
  financing: boolean;
  badge?: string;
}

const equipmentList: Equipment[] = [
  {
    id: "1",
    name: "Yamaha F15 Hors-Bord",
    category: "moteurs",
    description: "Moteur 4 temps fiable et économe, idéal pour les pirogues de pêche artisanale.",
    price: 1850000,
    priceUnit: "Prix total",
    monthlyPrice: 45000,
    image: equipMotorImg,
    rating: 4.8,
    inStock: true,
    financing: true,
    badge: "FINANCEMENT 100%",
  },
  {
    id: "2",
    name: "Filet Maillant Monofilament",
    category: "filets",
    description: "Haute résistance, maille de 40mm certifiée pour la pêche durable au Sénégal.",
    price: 125000,
    priceUnit: "Le rouleau",
    image: equipFiletImg,
    rating: 4.5,
    inStock: true,
    financing: false,
    badge: "EN STOCK",
  },
  {
    id: "3",
    name: "Gilet Pro-Marine 150N",
    category: "securite",
    description: "Gilet de sauvetage certifié ISO, indispensable pour chaque membre d'équipage.",
    price: 15500,
    priceUnit: "Unité",
    image: equipGiletImg,
    rating: 5.0,
    inStock: true,
    financing: false,
    badge: "SÉCURITÉ",
  },
  {
    id: "4",
    name: "GPS Sondeur Garmin",
    category: "gps",
    description: "Écran couleur 7 pouces, cartographie Afrique de l'Ouest, sondeur intégré.",
    price: 485000,
    priceUnit: "Prix total",
    monthlyPrice: 25000,
    image: equipGpsImg,
    rating: 4.9,
    inStock: false,
    financing: true,
  },
];

const categoryIcons: Record<string, React.ReactNode> = {
  all: <Grid3X3 className="h-4 w-4" />,
  moteurs: <Cog className="h-4 w-4" />,
  filets: <Anchor className="h-4 w-4" />,
  gps: <Navigation className="h-4 w-4" />,
  securite: <Shield className="h-4 w-4" />,
};

export default function Equipements() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFinancing, setShowFinancing] = useState(false);
  const [showInStock, setShowInStock] = useState(false);
  const { addToCart, setIsCartOpen } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();

  const filteredEquipment = equipmentList.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFinancing = !showFinancing || item.financing;
    const matchesStock = !showInStock || item.inStock;
    return matchesCategory && matchesSearch && matchesFinancing && matchesStock;
  });

  const handleAddToCart = (item: Equipment) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      priceUnit: item.priceUnit,
      image: item.image,
      category: item.category,
    });
    toast.success(`${item.name} ajouté au panier`);
  };

  const handleToggleFavorite = (item: Equipment) => {
    toggleFavorite({
      id: item.id,
      name: item.name,
      price: item.price,
      priceUnit: item.priceUnit,
      image: item.image,
      category: item.category,
    });
    if (isFavorite(item.id)) {
      toast.info(`${item.name} retiré des favoris`);
    } else {
      toast.success(`${item.name} ajouté aux favoris`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          <div className="grid gap-6 lg:grid-cols-4">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              {/* Categories */}
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="mb-3 font-semibold text-foreground">Catalogue Pro</h3>
                <p className="mb-4 text-xs text-muted-foreground">Équipements certifiés</p>
                <div className="space-y-1">
                  {equipmentCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        selectedCategory === cat.id
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {categoryIcons[cat.id]}
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Maintenance Widget */}
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="mb-3 font-semibold text-foreground">Ma Maintenance</h3>
                {maintenanceReminders.map((reminder) => (
                  <div key={reminder.id} className="mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-primary font-medium">{reminder.equipment.split("(")[0]}</span>
                      <span className={`text-sm font-bold ${reminder.status === "warning" ? "text-coral" : "text-success"}`}>
                        {reminder.progress}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden mb-1">
                      <div
                        className={`h-full rounded-full ${reminder.status === "warning" ? "bg-coral" : "bg-success"}`}
                        style={{ width: `${reminder.progress}%` }}
                      />
                    </div>
                    <p className={`text-xs ${reminder.status === "warning" ? "text-coral" : "text-muted-foreground"}`}>
                      {reminder.status === "warning" ? "Révision dans 12 heures d'utilisation" : "Système à jour"}
                    </p>
                  </div>
                ))}
                <Button variant="outline" className="w-full mt-2">
                  Planifier Entretien
                </Button>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Header */}
              <div>
                <p className="text-sm font-semibold text-primary mb-1">PLATEFORME PROFESSIONNELLE</p>
                <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
                  Équipements & Services
                </h1>
                <p className="mt-2 text-muted-foreground">
                  Optimisez vos sorties en mer avec du matériel de pointe et un financement adapté.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Button className="gap-2">
                  <CreditCard className="h-4 w-4" />
                  Demander un micro-crédit
                </Button>
                <Button variant="outline" className="gap-2" asChild>
                  <Link to="/commandes">
                    <Package className="h-4 w-4" />
                    Mes commandes
                  </Link>
                </Button>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-muted-foreground">Filtrer par:</span>
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                >
                  Tout
                </Button>
                <Button variant="outline" size="sm" className="gap-1">
                  Neuf
                  <ChevronRight className="h-3 w-3 rotate-90" />
                </Button>
                <Button
                  variant={showFinancing ? "default" : "outline"}
                  size="sm"
                  className="gap-1"
                  onClick={() => setShowFinancing(!showFinancing)}
                >
                  Financement disponible
                  <CreditCard className="h-3 w-3" />
                </Button>
                <Button
                  variant={showInStock ? "default" : "outline"}
                  size="sm"
                  className="gap-1"
                  onClick={() => setShowInStock(!showInStock)}
                >
                  En Stock
                  <CheckCircle className="h-3 w-3" />
                </Button>
              </div>

              {/* Products Section */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">Sélection pour vous</h2>
                  <Button variant="link" className="text-primary gap-1">
                    Voir tout le catalogue <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredEquipment.map((item) => (
                    <div
                      key={item.id}
                      className="group rounded-xl border border-border bg-card overflow-hidden transition-shadow hover:shadow-lg"
                    >
                      <div className="relative aspect-square overflow-hidden bg-muted">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                        {item.badge && (
                          <Badge
                            className={`absolute left-3 top-3 ${
                              item.badge === "FINANCEMENT 100%"
                                ? "bg-primary"
                                : item.badge === "EN STOCK"
                                ? "bg-success"
                                : "bg-destructive"
                            }`}
                          >
                            {item.badge}
                          </Badge>
                        )}
                        <button
                          onClick={() => handleToggleFavorite(item)}
                          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-all hover:scale-110 ${
                            isFavorite(item.id)
                              ? "bg-coral text-white"
                              : "bg-white/90 text-muted-foreground hover:text-coral"
                          }`}
                          aria-label={isFavorite(item.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                        >
                          <Heart className={`h-5 w-5 ${isFavorite(item.id) ? "fill-current" : ""}`} />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase text-primary">
                            {equipmentCategories.find((c) => c.id === item.category)?.label || item.category}
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-coral text-coral" />
                            <span className="text-xs font-medium text-coral">{item.rating}</span>
                          </div>
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">{item.name}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                          {item.description}
                        </p>
                        <div className="mb-3">
                          <p className="text-xs text-muted-foreground">{item.priceUnit}</p>
                          <div className="flex items-baseline gap-2">
                            <p className="text-lg font-bold text-foreground">
                              {item.price.toLocaleString()} FCFA
                            </p>
                            {item.monthlyPrice && (
                              <p className="text-xs text-primary">
                                Dès {item.monthlyPrice.toLocaleString()} FCFA / mois
                              </p>
                            )}
                          </div>
                        </div>
                        {item.financing ? (
                          <Button
                            variant="outline"
                            className="w-full gap-2"
                          >
                            <Info className="h-4 w-4" />
                            Détails & Devis
                          </Button>
                        ) : (
                          <Button
                            className="w-full gap-2"
                            onClick={() => handleAddToCart(item)}
                            disabled={!item.inStock}
                          >
                            <ShoppingCart className="h-4 w-4" />
                            {item.inStock ? "Ajouter au panier" : "Rupture de stock"}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Maintenance & SAV Section */}
              <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Wrench className="h-6 w-6 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Centre de Maintenance & SAV</h2>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <h3 className="font-medium text-foreground mb-3">Rappels de révision actifs</h3>
                    <div className="space-y-3">
                      {maintenanceReminders.map((reminder) => (
                        <div
                          key={reminder.id}
                          className="flex items-center justify-between rounded-lg border border-border p-3"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                reminder.status === "warning" ? "bg-coral/10" : "bg-success/10"
                              }`}
                            >
                              {reminder.status === "warning" ? (
                                <AlertTriangle className="h-5 w-5 text-coral" />
                              ) : (
                                <CheckCircle className="h-5 w-5 text-success" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-foreground text-sm">{reminder.equipment}</p>
                              <p className="text-xs text-muted-foreground">{reminder.message}</p>
                            </div>
                          </div>
                          {reminder.status === "warning" && (
                            <Button size="sm" variant="default" className="bg-primary">
                              Réserver
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <h3 className="font-semibold text-primary mb-2">Partenaires Bancaires</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Financez vos réparations majeures ou l'achat d'un nouveau moteur avec nos partenaires.
                    </p>
                    <div className="flex gap-2 mb-4">
                      {bankPartners.map((bank) => (
                        <Badge key={bank} variant="outline" className="px-4 py-2">
                          {bank}
                        </Badge>
                      ))}
                    </div>
                    <Button className="w-full bg-primary">
                      Simuler un crédit équipement
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
