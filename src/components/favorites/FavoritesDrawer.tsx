import { useFavorites } from "@/contexts/FavoritesContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Heart,
  Trash2,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

interface FavoritesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FavoritesDrawer({ open, onOpenChange }: FavoritesDrawerProps) {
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-coral fill-coral" />
            Mes Favoris
            {favorites.length > 0 && (
              <Badge variant="secondary">{favorites.length} article(s)</Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {favorites.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Heart className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Aucun favori
            </h3>
            <p className="text-center text-muted-foreground">
              Ajoutez des équipements à vos favoris pour les retrouver facilement.
            </p>
            <Button onClick={() => onOpenChange(false)}>
              Parcourir les équipements
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4">
              <div className="space-y-4">
                {favorites.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 rounded-lg border border-border p-3"
                  >
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <h4 className="font-medium text-foreground line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {item.priceUnit}
                        </p>
                        <p className="font-semibold text-primary">
                          {item.price.toLocaleString()} FCFA
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          className="gap-1"
                          onClick={() => handleAddToCart(item)}
                        >
                          <ShoppingCart className="h-3 w-3" />
                          Ajouter
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleRemove(item.id, item.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <Button
                className="w-full gap-2"
                onClick={() => {
                  favorites.forEach((item) => handleAddToCart(item));
                  onOpenChange(false);
                }}
              >
                <Sparkles className="h-4 w-4" />
                Tout ajouter au panier
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => onOpenChange(false)}
              >
                Continuer mes achats
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
