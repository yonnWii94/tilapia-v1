import { Button } from "@/components/ui/button";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useCart } from "@/contexts/CartContext";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function Favorites() {
  const { favorites, removeFromFavorites, clearFavorites } = useFavorites();
  const { addToCart } = useCart();

  const handleAddToCart = (item: typeof favorites[0]) => {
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

  const handleRemove = (id: string, name: string) => {
    removeFromFavorites(id);
    toast.info(`${name} retiré des favoris`);
  };

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          {/* Header */}
          <div className="mb-6">
            <Link
              to="/equipements"
              className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour aux équipements
            </Link>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground lg:text-3xl flex items-center gap-3">
                  <Heart className="h-8 w-8 text-coral fill-coral" />
                  Mes Favoris
                </h1>
                <p className="mt-2 text-muted-foreground">
                  {favorites.length} article(s) sauvegardé(s)
                </p>
              </div>
              {favorites.length > 0 && (
                <Button
                  variant="outline"
                  className="gap-2 text-destructive hover:text-destructive"
                  onClick={() => {
                    clearFavorites();
                    toast.info("Tous les favoris ont été supprimés");
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  Tout supprimer
                </Button>
              )}
            </div>
          </div>

          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted">
                <Heart className="h-12 w-12 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">
                Aucun favori
              </h2>
              <p className="text-center text-muted-foreground max-w-md">
                Ajoutez des équipements à vos favoris en cliquant sur le cœur pour les retrouver facilement.
              </p>
              <Button asChild>
                <Link to="/equipements">Parcourir les équipements</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favorites.map((item) => (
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
                    <button
                      onClick={() => handleRemove(item.id, item.name)}
                      className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-coral shadow-md transition-transform hover:scale-110"
                    >
                      <Heart className="h-5 w-5 fill-coral" />
                    </button>
                  </div>
                  <div className="p-4">
                    <span className="text-xs font-semibold uppercase text-primary">
                      {item.category}
                    </span>
                    <h3 className="font-semibold text-foreground mt-1 mb-2">{item.name}</h3>
                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground">{item.priceUnit}</p>
                      <p className="text-lg font-bold text-foreground">
                        {item.price.toLocaleString()} FCFA
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1 gap-2"
                        onClick={() => handleAddToCart(item)}
                      >
                        <ShoppingCart className="h-4 w-4" />
                        Ajouter
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleRemove(item.id, item.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
    </div>
  );
}
