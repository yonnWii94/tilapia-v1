import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, Sparkles, Plus, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NAV_MODULES } from "@/data/navModules";
import { useAuth } from "@/contexts/AuthContext";
import { products } from "@/data/products";
import { recentTrips } from "@/data/logbook";
import { readAlerts } from "@/lib/geofenceAlerts";
import { regionsSenegal } from "@/data/regions-senegal";
import { distanceKm } from "@/lib/geo";
import { generateUUID } from '../../utils/uuid'; // ajustez le chemin


type Msg = { id: string; role: "user" | "tila"; text: string; ts?: number; suggest?: { label: string; to: string }[] };
type Conversation = { id: string; title: string; updatedAt: number; messages: Msg[] };

const keyFor = (uid: string) => `tila.chat.v2.${uid}`;

const HELP: { keywords: string[]; answer: string; suggest?: { label: string; to: string }[] }[] = [
  { keywords: ["bonjour", "salut", "hello", "hi"], answer: "Salaam ! Je suis Tila, votre assistante halieutique. Posez-moi une question sur un module, un poisson, une procédure ou une région." },
  { keywords: ["merci"], answer: "Avec plaisir 🙏 — n'hésitez pas si vous avez besoin d'autre chose." },
  { keywords: ["enchere", "enchères", "vente"], answer: "Les enchères en temps réel se trouvent dans le module Enchères. Vous pouvez enchérir ou visiter la salle 3D.", suggest: [{ label: "Enchères", to: "/encheres" }, { label: "Enchères 3D", to: "/encheres-3d" }] },
  { keywords: ["licence", "permis", "papier"], answer: "Vos licences et permis maritimes se demandent et se paient directement dans le module Permis.", suggest: [{ label: "Permis maritimes", to: "/permis-maritimes" }] },
  { keywords: ["meteo", "météo", "marée", "maree", "vent"], answer: "Prévisions 7 jours, marées et alertes vent : module Météo Marine.", suggest: [{ label: "Météo", to: "/meteo" }] },
  { keywords: ["vms", "bateau", "navire", "position"], answer: "Suivi VMS et cartographie temps réel des navires sur la carte Leaflet.", suggest: [{ label: "VMS", to: "/vms" }, { label: "Jumeau navire", to: "/jumeau-navire" }] },
  { keywords: ["formation", "cours", "apprendre"], answer: "Cursus complet, cartographie des parcours et classes immersives 3D.", suggest: [{ label: "Formation", to: "/formation" }, { label: "Cartographie", to: "/cartographie-formation" }] },
  { keywords: ["thiof", "yaboy", "sardine", "capitaine", "mérou", "meru", "poisson", "espèce", "espece"], answer: "Retrouvez la préparation culinaire par espèce, les prix temps réel et les stocks au quai.", suggest: [{ label: "Préparation culinaire", to: "/preparation-culinaire" }, { label: "Prix temps réel", to: "/prix-temps-reel" }] },
  { keywords: ["jeu", "game", "labyrinthe", "gagner"], answer: "Jouez au labyrinthe (3 niveaux de difficulté + classement) et gagnez des points de fidélité.", suggest: [{ label: "Jeu labyrinthe", to: "/jeu-labyrinthe" }, { label: "Récompenses", to: "/recompenses" }] },
  { keywords: ["recompense", "récompense", "points", "cashback", "badge"], answer: "Vos points, cashback, badges et niveaux fidélité sont dans le module Récompenses.", suggest: [{ label: "Récompenses", to: "/recompenses" }] },
  { keywords: ["urgence", "sos", "sauvetage"], answer: "🚨 En cas d'urgence en mer, déclenchez le SOS Maritime immédiatement.", suggest: [{ label: "SOS Maritime", to: "/sos-maritime" }] },
  { keywords: ["profil", "role", "rôle", "menu", "navigation"], answer: "Vous pouvez changer de rôle, avatar et mode de menu depuis les paramètres de navigation ou en cliquant sur votre profil.", suggest: [{ label: "Paramètres", to: "/parametres-navigation" }] },
];

function roleAnswer(q: string, role: string): Msg | null {
  const s = q.toLowerCase();
  if (role === "pecheur" && ["sortie", "capture", "zone", "pêche", "peche"].some((word) => s.includes(word))) {
    const latest = recentTrips[0];
    const catchKg = latest.catches.reduce((sum, item) => sum + item.quantity, 0);
    return { id: crypto.randomUUID(), role: "tila", ts: Date.now(), text: `Votre dernière sortie enregistrée partait de ${latest.departurePort} vers ${latest.zone}, avec ${catchKg} kg capturés. Je peux ouvrir le journal ou la planification.`, suggest: [{ label: "Journal de bord", to: "/logbook" }, { label: "Planifier une sortie", to: "/planification" }] };
  }
  if (["usine", "entreprise"].includes(role) && ["stock", "rupture", "qualité", "qualite", "froid"].some((word) => s.includes(word))) {
    const low = products.filter((item) => item.stock < 100);
    return { id: crypto.randomUUID(), role: "tila", ts: Date.now(), text: `${low.length} référence(s) sont sous 100 unités : ${low.map((item) => `${item.name} (${item.stock})`).join(", ")}. Consultez les stocks 3D et l’analyse qualité.`, suggest: [{ label: "Stocks 3D", to: "/jumeau-stock-3d" }, { label: "Qualité IA", to: "/analyse-qualite-ia" }] };
  }
  if (role === "erp" && ["alerte", "géofence", "geofence", "région", "region", "supervision"].some((word) => s.includes(word))) {
    const alerts = readAlerts();
    const critical = alerts.filter((item) => !item.acknowledged && item.severity === "critical").length;
    return { id: crypto.randomUUID(), role: "tila", ts: Date.now(), text: `La supervision compte ${alerts.length} alerte(s), dont ${critical} critique(s) non acquittée(s). Le centre d’alertes et le réseau régional donnent la vue complète.`, suggest: [{ label: "Centre d’alertes", to: "/alertes" }, { label: "Réseau régional", to: "/reseau-regional" }] };
  }
  return null;
}

function regionalAnswer(q: string): Msg | null {
  const s = q.toLowerCase();
  const target = regionsSenegal.find((r) => s.includes(r.ville.toLowerCase()) || s.includes(r.id));
  if (!target) return null;
  const actifs = Object.entries(target.poles).filter(([, on]) => on).map(([name]) => name);
  const autres = regionsSenegal
    .filter((r) => r.id !== target.id)
    .map((r) => ({ ville: r.ville, km: distanceKm(target.position, r.position) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 3);
  const trips = recentTrips.filter((t) => t.departurePort.toLowerCase().includes(target.ville.toLowerCase()));
  const kg = trips.reduce((sum, t) => sum + t.catches.reduce((acc, c) => acc + c.quantity, 0), 0);
  const alerts = readAlerts().filter((a) => !a.acknowledged).length;

  const parts = [`${target.ville} (${target.region}, phase ${target.phase}) : ${target.description}`];
  if (s.includes("pêche") || s.includes("peche") || s.includes("capture")) {
    parts.push(trips.length ? `${trips.length} sortie(s) enregistrée(s) au départ de ${target.ville} pour ${kg} kg débarqués.` : `Aucune sortie enregistrée au départ de ${target.ville} pour le moment.`);
  }
  if (s.includes("logistique") || s.includes("transport") || s.includes("froid")) {
    parts.push(`Logistique ${target.poles.logistique ? "active" : "non encore déployée"}, stockage froid ${target.poles.stockage ? "opérationnel" : "à créer"}. Distances : ${autres.map((r) => `${r.ville} ${r.km.toFixed(0)} km`).join(", ")}.`);
  }
  if (s.includes("environnement") || s.includes("durab") || s.includes("biodiv")) {
    parts.push(`Pôle environnement ${target.poles.environnement ? "actif" : "inactif"} · ${alerts} alerte(s) de géorepérage non acquittée(s) au niveau national.`);
  }
  parts.push(`Pôles actifs : ${actifs.join(", ")} · ${target.ambassadeurs} ambassadeurs.`);

  const suggest = [{ label: "Réseau régional", to: "/reseau-regional" }];
  if (["dakar", "mbour", "saint-louis"].includes(target.id)) suggest.unshift({ label: `Scène 3D ${target.ville}`, to: `/reseau-regional/${target.id}/3d` });
  return { id: crypto.randomUUID(), role: "tila", ts: Date.now(), text: parts.join(" "), suggest };
}

function findAnswer(q: string, role: string): Msg {
  const contextual = roleAnswer(q, role);
  if (contextual) return contextual;
  const regional = regionalAnswer(q);
  if (regional) return regional;
  const s = q.toLowerCase();
  for (const h of HELP) if (h.keywords.some((k) => s.includes(k))) return { id: crypto.randomUUID(), role: "tila", text: h.answer, ts: Date.now(), suggest: h.suggest };
  const hits = NAV_MODULES.filter((m) => s.includes(m.id) || s.includes(m.label.toLowerCase())).slice(0, 4);
  if (hits.length) return { id: crypto.randomUUID(), role: "tila", text: `J'ai trouvé ${hits.length} module(s) qui correspondent :`, ts: Date.now(), suggest: hits.map((m) => ({ label: `${m.emoji} ${m.label}`, to: m.to })) };
  return { id: crypto.randomUUID(), role: "tila", text: "Je ne suis pas encore experte sur ce sujet, mais je peux vous guider. Essayez : « enchères », « météo », « préparation thiof », « récompenses », « SOS », ou tapez le nom d'un module.", ts: Date.now() };
}

const welcome = (name?: string): Msg => ({
  id: crypto.randomUUID(),
  role: "tila",
  ts: Date.now(),
  text: `Salaam ${name?.split(" ")[0] || ""} 👋 Je suis Tila, votre IA halieutique. Comment puis-je vous aider ?`,
});

export default function TilaChat() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const uid = user?.id || "anon";

  // Restore this user's conversations after reconnection
  // useEffect(() => {
  //   setLoaded(false);
  //   let convos: Conversation[] = [];
  //   try {
  //     const raw = localStorage.getItem(keyFor(uid));
  //     if (raw) {
  //       const parsed = JSON.parse(raw);
  //       convos = Array.isArray(parsed?.conversations) ? parsed.conversations : [];
  //     }
  //   } catch {}
  //   if (!convos.length) {
  //     convos = [{ id: 1, title: "Nouvelle discussion", updatedAt: Date.now(), messages: [welcome(user?.name)] }];
  //   }
  //   setConversations(convos);
  //   setActiveId(convos[0].id);
  //   setLoaded(true);
  // }, [uid, user?.name]);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(keyFor(uid), JSON.stringify({ conversations: conversations.slice(0, 20), activeId })); } catch {}
  }, [conversations, activeId, uid, loaded]);

  const active = conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [active?.messages, open]);

  if (!user) return null;
  if (["/connexion", "/register", "/"].includes(location.pathname)) return null;

  const pushMessages = (msgs: Msg[]) => {
    setConversations((cs) => cs.map((c) => c.id === active?.id
      ? {
          ...c,
          messages: [...c.messages, ...msgs].slice(-100),
          updatedAt: Date.now(),
          title: c.title === "Nouvelle discussion" && msgs[0]?.role === "user" ? msgs[0].text.slice(0, 38) : c.title,
        }
      : c));
  };

  const send = () => {
    const t = input.trim(); if (!t || !active) return;
    pushMessages([{ id: crypto.randomUUID(), role: "user", text: t, ts: Date.now() }]);
    setInput("");
    setTimeout(() => pushMessages([findAnswer(t, user.role)]), 400);
  };

  const newConversation = () => {
    const c: Conversation = { id: crypto.randomUUID(), title: "Nouvelle discussion", updatedAt: Date.now(), messages: [welcome(user.name)] };
    setConversations((cs) => [c, ...cs]);
    setActiveId(c.id);
    setShowHistory(false);
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 left-6 z-40 h-14 w-14 rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-600 text-white shadow-xl flex items-center justify-center"
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
        animate={{ y: [0, -4, 0] }} transition={{ y: { repeat: Infinity, duration: 2.4 } }}
        title="Tila IA"
      >
        <Bot className="h-6 w-6" />
        <span className="absolute -top-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full ring-2 ring-background animate-pulse" />
      </motion.button>

      <AnimatePresence>
        {open && active && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 left-6 z-40 w-[340px] max-w-[calc(100vw-3rem)] h-[500px] max-h-[70vh] bg-background border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <div>
                  <p className="font-bold text-sm leading-tight">Tila IA</p>
                  <p className="text-[10px] opacity-90 truncate max-w-[140px]">{active.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setShowHistory((v) => !v)} title="Historique" className="h-8 w-8 rounded-full hover:bg-white/20 flex items-center justify-center"><History className="h-4 w-4" /></button>
                <button onClick={newConversation} title="Nouvelle discussion" className="h-8 w-8 rounded-full hover:bg-white/20 flex items-center justify-center"><Plus className="h-4 w-4" /></button>
                <button onClick={() => setOpen(false)} className="h-8 w-8 rounded-full hover:bg-white/20 flex items-center justify-center"><X className="h-4 w-4" /></button>
              </div>
            </div>

            {showHistory ? (
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                <p className="text-[11px] text-muted-foreground px-1 pb-1">Vos discussions enregistrées</p>
                {conversations.map((c) => (
                  <div key={c.id} className={`rounded-lg border p-2 flex items-center gap-2 ${c.id === active.id ? "border-primary bg-primary/5" : ""}`}>
                    <button onClick={() => { setActiveId(c.id); setShowHistory(false); }} className="flex-1 text-left min-w-0">
                      <p className="text-sm font-medium truncate">{c.title}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(c.updatedAt).toLocaleString("fr-FR")} · {c.messages.length} messages</p>
                    </button>
                    {conversations.length > 1 && (
                      <button
                        onClick={() => setConversations((cs) => {
                          const rest = cs.filter((x) => x.id !== c.id);
                          if (c.id === activeId) setActiveId(rest[0]?.id ?? null);
                          return rest;
                        })}
                        className="text-[10px] text-destructive px-1"
                      >Suppr.</button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
                {active.messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      <p>{m.text}</p>
                      {m.suggest && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {m.suggest.map((s, i) => (
                            <button key={i} onClick={() => { setOpen(false); navigate(s.to); }}
                              className="text-[11px] bg-background border rounded-full px-2 py-1 hover:bg-primary hover:text-primary-foreground transition">
                              {s.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-2 border-t flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)}
                onFocus={() => setShowHistory(false)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Posez votre question..." className="text-sm" />
              <Button size="icon" onClick={send}><Send className="h-4 w-4" /></Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
