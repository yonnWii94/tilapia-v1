import { Anchor, Globe, Mail } from "lucide-react";

const footerLinks = {
  services: [
    { label: "Portail Pêcheurs", href: "#" },
    { label: "Marché de Gros Digital", href: "#" },
    { label: "Observatoire des Prix", href: "#" },
    { label: "Gestion de Flotte", href: "#" },
  ],
  liens: [
    { label: "Ministère de la Pêche", href: "#" },
    { label: "Statistiques Nationales", href: "#" },
    { label: "Réglementations", href: "#" },
    { label: "Actualités", href: "#" },
  ],
  partenaires: [
    { label: "MINISTÈRE DE LA PÊCHE", href: "#" },
    { label: "BCEAO", href: "#" },
    { label: "CRODT", href: "#" },
    { label: "ANAM", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <a href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Anchor className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground">
                TILAPIA <span className="text-primary">Sénégal</span>
              </span>
            </a>
            <p className="text-sm text-muted-foreground">
              Accélérer la transformation numérique du secteur de la pêche pour un avenir bleu durable et prospère au Sénégal.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                aria-label="Site web"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Services</h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Liens Utiles */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Liens Utiles</h4>
            <ul className="space-y-3">
              {footerLinks.liens.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Partenaires */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Partenaires Institutionnels</h4>
            <div className="flex flex-wrap gap-2">
              {footerLinks.partenaires.map((partner) => (
                <span
                  key={partner.label}
                  className="rounded-md border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  {partner.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2027 Plateforme Tilapia Sénégal. Tous droits réservés.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Conditions d'utilisation
            </a>
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Politique de confidentialité
            </a>
            <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Mentions légales
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
