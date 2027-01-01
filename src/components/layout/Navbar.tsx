import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Menu, X, Anchor, ShoppingCart, Heart, MessageCircle } from "lucide-react";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { FavoritesDrawer } from "@/components/favorites/FavoritesDrawer";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useChat } from "@/contexts/ChatContext";

const navLinks = [
  { href: "/marketplace", label: "Marketplace" },
  //{ href: "/encheres", label: "Enchères" },
  //{ href: "/vms", label: "VMS" },
 // { href: "/logistique", label: "Logistique" },
 // { href: "/aquaculture", label: "Aquaculture" },
 // { href: "/ressources-quai", label: "Ressources Quai" },
 // { href: "/planification", label: "Planification" },
  //{ href: "/logbook", label: "Logbook" },
  //{ href: "/cooperatives", label: "Coopératives" },
  //{ href: "/subventions", label: "Subventions" },
  //{ href: "/formation", label: "Formation" },
  //{ href: "/certifications", label: "Certifications" },
  //{ href: "/innovations", label: "Innovations" },
  //{ href: "/forum", label: "Forum" },
  //{ href: "/temoignages", label: "Témoignages" },
  { href: "/portail-acheteurs", label: "Portail B2B" },
  { href: "/meteo", label: "Météo" },
 // { href: "/dashboard", label: "Dashboard" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const { getCartCount, setIsCartOpen } = useCart();
  const { getFavoritesCount } = useFavorites();
  const { getTotalUnread, setIsChatOpen } = useChat();
  
  const cartCount = getCartCount();
  const favoritesCount = getFavoritesCount();
  const unreadCount = getTotalUnread();

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-7xl items-center justify-between px-4">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              
              {/* <Anchor className="h-5 w-5 text-primary-foreground" /> */}

              <img src="../../../public/logo.png" alt="" />
            </div>
            <span className="text-lg font-bold text-foreground">
              TILAPIA <span className="text-primary">Sénégal</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-2 lg:flex">
            {/* Chat */}
            <button
              onClick={() => setIsChatOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Ouvrir les messages"
            >
              <MessageCircle className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-coral p-0 text-xs text-white">
                  {unreadCount}
                </Badge>
              )}
            </button>

            {/* Favorites */}
            <button
              onClick={() => setIsFavoritesOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Ouvrir les favoris"
            >
              <Heart className="h-5 w-5" />
              {favoritesCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-coral p-0 text-xs text-white">
                  {favoritesCount}
                </Badge>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Ouvrir le panier"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-primary p-0 text-xs">
                  {cartCount}
                </Badge>
              )}
            </button>

            <NotificationCenter />
            <Button variant="hero" size="default" asChild>
              <a href="/connexion">Connexion</a>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setIsChatOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground"
              aria-label="Ouvrir les messages"
            >
              <MessageCircle className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-coral p-0 text-xs text-white">
                  {unreadCount}
                </Badge>
              )}
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground"
              aria-label="Ouvrir le panier"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-primary p-0 text-xs">
                  {cartCount}
                </Badge>
              )}
            </button>
            <NotificationCenter />
            <button
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="border-t border-border bg-background lg:hidden">
            <nav className="container flex flex-col gap-2 px-4 py-4">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <a
                href="/favoris"
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                onClick={() => setIsOpen(false)}
              >
                <Heart className="h-4 w-4" />
                Mes favoris
                {favoritesCount > 0 && (
                  <Badge variant="secondary" className="ml-auto">
                    {favoritesCount}
                  </Badge>
                )}
              </a>
              <a
                href="/commandes"
                className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                onClick={() => setIsOpen(false)}
              >
                Mes commandes
              </a>
              <div className="mt-4 flex flex-col gap-2">
                <Button variant="hero" size="lg" className="w-full" asChild>
                  <a href="/connexion">Connexion</a>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <FavoritesDrawer open={isFavoritesOpen} onOpenChange={setIsFavoritesOpen} />
    </>
  );
}
