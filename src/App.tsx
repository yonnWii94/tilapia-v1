import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { ChatProvider } from "@/contexts/ChatContext";
import { EcommerceProvider } from "@/contexts/EcommerceContext";
import EcommerceCatalogue from "./pages/EcommerceCatalogue";
import EspaceClient from "./pages/EspaceClient";
import ConseillerIA from "./pages/ConseillerIA";
import EcommerceProduct from "./pages/EcommerceProduct";
import EcommerceCart from "./pages/EcommerceCart";
import EcommerceCheckout from "./pages/EcommerceCheckout";
import EcommerceMyOrders from "./pages/EcommerceMyOrders";
import EcommerceSellerDashboard from "./pages/EcommerceSellerDashboard";
import { AuthProvider, useAuth, profileHome, type UserRole } from "@/contexts/AuthContext";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ChatDrawer } from "@/components/chat/ChatDrawer";
import { getProfileConfig } from "@/components/layout/profileNavItems";
import SidebarLayout from "@/components/layout/SidebarLayout";
import Index from "./pages/Index";
import Marketplace from "./pages/Marketplace";
import Encheres from "./pages/Encheres";
import Connexion from "./pages/Connexion";
import Register from "./pages/Register";
import VMS from "./pages/VMS";
import Dashboard from "./pages/Dashboard";
import Equipements from "./pages/Equipements";
import Meteo from "./pages/Meteo";
import OrderHistory from "./pages/OrderHistory";
import Favorites from "./pages/Favorites";
import Logistique from "./pages/Logistique";
import Formation from "./pages/Formation";
import Logbook from "./pages/Logbook";
import Cooperatives from "./pages/Cooperatives";
import Subventions from "./pages/Subventions";
import Temoignages from "./pages/Temoignages";
import Certifications from "./pages/Certifications";
import PortailAcheteurs from "./pages/PortailAcheteurs";
import Aquaculture from "./pages/Aquaculture";
import RessourcesQuai from "./pages/RessourcesQuai";
import Planification from "./pages/Planification";
import Innovations from "./pages/Innovations";
import Forum from "./pages/Forum";
import PecheSportive from "./pages/PecheSportive";
import ReposBiologique from "./pages/ReposBiologique";
import Solidarite from "./pages/Solidarite";
import Port3D from "./pages/Port3D";
import Inspection3D from "./pages/Inspection3D";
import Encheres3D from "./pages/Encheres3D";
import CartographieFormation from "./pages/CartographieFormation";
import FormationCRUD from "./pages/FormationCRUD";
import PanoramaViewer from "./pages/PanoramaViewer";
import Simulateur3D from "./pages/Simulateur3D";
import DashboardEtat from "./pages/DashboardEtat";
import PermisMaritimes from "./pages/PermisMaritimes";
import Badges from "./pages/Badges";
import SimulateurEntretien from "./pages/SimulateurEntretien";
import SimulateurDrone from "./pages/SimulateurDrone";
import JumeauEntrepot from "./pages/JumeauEntrepot";
import JumeauConteneur from "./pages/JumeauConteneur";
import FormationScene from "./pages/FormationScene";
import EcosystemeMetiers from "./pages/EcosystemeMetiers";
import FloatingActionButton from "./components/FloatingActionButton";
import NotFound from "./pages/NotFound";
import ERP from "./pages/ERP";
import TMS from "./pages/TMS";
import Administration from "./pages/Administration";
import ServiceHub from "./pages/ServiceHub";
import Fintech from "./pages/Fintech";
import OpenData from "./pages/OpenData";
import SOSMaritime from "./pages/SOSMaritime";
import AntiPertes from "./pages/AntiPertes";
import PrixTempsReel from "./pages/PrixTempsReel";
import DetectionINN from "./pages/DetectionINN";
import Conducteur from "./pages/Conducteur";
import MarketplaceAvance from "./pages/MarketplaceAvance";
import ReseauPro from "./pages/ReseauPro";
import JumeauFlotte from "./pages/JumeauFlotte";
import JumeauNavire from "./pages/JumeauNavire";
import DemandesDistribuees from "./pages/DemandesDistribuees";
import MarcheAlgues from "./pages/MarcheAlgues";
import RecyclageMarin from "./pages/RecyclageMarin";
import CreditsCarbone from "./pages/CreditsCarbone";
import Microcredit from "./pages/Microcredit";
import AssuranceClimat from "./pages/AssuranceClimat";
import MaintenancePredictive from "./pages/MaintenancePredictive";
import AvatarsLipsync from "./pages/AvatarsLipsync";
import DronesPeche from "./pages/DronesPeche";
import IAAntiGaspillage from "./pages/IAAntiGaspillage";
import ConversionAuto from "./pages/ConversionAuto";
import AnalyseQualiteIA from "./pages/AnalyseQualiteIA";
import JumeauStock3D from "./pages/JumeauStock3D";
import DronesLogistique from "./pages/DronesLogistique";
import DronesSurveillance from "./pages/DronesSurveillance";
import UsineProduction from "./pages/UsineProduction";
import UsineQualiteHACCP from "./pages/UsineQualiteHACCP";
import UsineTracabilite from "./pages/UsineTracabilite";
import HotelMenuIngenierie from "./pages/HotelMenuIngenierie";
import HotelApprovisionnement from "./pages/HotelApprovisionnement";
import HotelEvenements from "./pages/HotelEvenements";
import HotelPrevisionMenu from "./pages/HotelPrevisionMenu";
import HotelTracabiliteHACCP from "./pages/HotelTracabiliteHACCP";
import HotelCommandesFournisseurs from "./pages/HotelCommandesFournisseurs";
import IndustriesHub from "./pages/IndustriesHub";
import IndustrieHub from "./pages/IndustrieHub";
import RecrutementRH from "./pages/RecrutementRH";
import DiamniadioHub from "./pages/DiamniadioHub";
import HeritageTransmission from "./pages/HeritageTransmission";
import IndustriesBoutique from "./pages/IndustriesBoutique";
import AdminModeration from "./pages/AdminModeration";
import TalentsAnnuaire from "./pages/TalentsAnnuaire";
import TalentProfile from "./pages/TalentProfile";
import ReseauRegional from "./pages/ReseauRegional";
import VendeursAmbulants from "./pages/VendeursAmbulants";
import CamionFrigorifique from "./pages/CamionFrigorifique";
import LivraisonInstantanee from "./pages/LivraisonInstantanee";
import AuditLog from "./pages/AuditLog";
import Recompenses from "./pages/Recompenses";
import Parrainage from "./pages/Parrainage";
import Ambassadeurs from "./pages/Ambassadeurs";
import GeofenceAlerts from "./pages/GeofenceAlerts";
import Facturation from "./pages/Facturation";
import Tontine from "./pages/Tontine";
import { IndustryHubProvider } from "@/contexts/IndustryHubContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { AuditLogProvider } from "@/contexts/AuditLogContext";
import { NavigationModeProvider } from "@/contexts/NavigationModeContext";
import { NavigationLauncher } from "@/components/navmodes/NavigationLauncher";
import NavigationSettings from "./pages/NavigationSettings";
import AlertsCenter from "./pages/AlertsCenter";
import JeuLabyrinthe from "./pages/JeuLabyrinthe";
import PreparationCulinaire from "./pages/PreparationCulinaire";
import TilaChat from "./components/tila/TilaChat";
import MonCompte from "./pages/MonCompte";
import Region3D from "./pages/Region3D";
import EntrepriseB2B from "./pages/EntrepriseB2B";
import EspaceTransporteur from "./pages/EspaceTransporteur";
import EspacePecheur from "./pages/EspacePecheur";
import EspaceMareyeur from "./pages/EspaceMareyeur";
import { FishTradeProvider } from "@/contexts/FishTradeContext";
import AdministrationCentrale from "./pages/AdministrationCentrale";
import TrouverTransporteur from "./pages/TrouverTransporteur";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/connexion" replace />;
  return <>{children}</>;
}

function ClientRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/connexion" replace />;
  if (user.role !== "client") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function BusinessRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/connexion" replace />;
  if (user.role !== "entreprise") return <Navigate to={user.role === "client" ? "/espace-client" : "/dashboard"} replace />;
  return <>{children}</>;
}

function ProfileRoute({roles,children}:{roles:UserRole[];children:React.ReactNode}) {
 const {user}=useAuth();
 if(!user)return <Navigate to="/connexion" replace/>;
 if(!roles.includes(user.role))return <Navigate to={profileHome(user.role)} replace/>;
 return <>{children}</>;
}

function AuthenticatedLayout() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/connexion" replace />;
  const config = getProfileConfig(user.role);
  return <SidebarLayout title={config.title} subtitle={config.subtitle} groups={config.groups} />;
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Index />} />
      
      <Route path="/index.html/connexion"
       element={isAuthenticated ? 
       <Navigate to={profileHome(user?.role)} replace /> 
       : <Connexion />} />
      <Route path="/index.html/register"
       element={isAuthenticated ? 
       <Navigate to={profileHome(user?.role)} replace />
        : <Register />} />

      <Route element={<ProtectedRoute><AuthenticatedLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={user?.role === "pecheur" ? <Navigate to="/espace-pecheur" replace /> : <Dashboard />} />
        <Route path="/espace-pecheur" element={<ProfileRoute roles={["pecheur"]}><EspacePecheur /></ProfileRoute>} />
        <Route path="/espace-pecheur/:section" element={<ProfileRoute roles={["pecheur"]}><EspacePecheur /></ProfileRoute>} />
        <Route path="/espace-mareyeur" element={<ProfileRoute roles={["mareyeur", "vendeur"]}><EspaceMareyeur /></ProfileRoute>} />
        <Route path="/espace-mareyeur/:section" element={<ProfileRoute roles={["mareyeur", "vendeur"]}><EspaceMareyeur /></ProfileRoute>} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/encheres" element={<Encheres />} />
        <Route path="/vms" element={<VMS />} />
        <Route path="/equipements" element={<Equipements />} />
        <Route path="/meteo" element={<Meteo />} />
        <Route path="/commandes" element={<OrderHistory />} />
        <Route path="/favoris" element={<Favorites />} />
        <Route path="/logistique" element={<Logistique />} />
        <Route path="/formation" element={<Formation />} />
        <Route path="/logbook" element={<Logbook />} />
        <Route path="/cooperatives" element={<Cooperatives />} />
        <Route path="/subventions" element={<Subventions />} />
        <Route path="/temoignages" element={<Temoignages />} />
        <Route path="/certifications" element={<Certifications />} />
        <Route path="/portail-acheteurs" element={<PortailAcheteurs />} />
        <Route path="/aquaculture" element={<Aquaculture />} />
        <Route path="/ressources-quai" element={<RessourcesQuai />} />
        <Route path="/planification" element={<Planification />} />
        <Route path="/innovations" element={<Innovations />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/peche-sportive" element={<PecheSportive />} />
        <Route path="/repos-biologique" element={<ReposBiologique />} />
        <Route path="/solidarite" element={<Solidarite />} />
        <Route path="/port-3d" element={<Port3D />} />
        <Route path="/inspection-3d" element={<Inspection3D />} />
        <Route path="/encheres-3d" element={<Encheres3D />} />
        <Route path="/cartographie-formation" element={<CartographieFormation />} />
        <Route path="/gestion-formations" element={<FormationCRUD />} />
        <Route path="/panorama" element={<PanoramaViewer />} />
        <Route path="/simulateur-3d" element={<Simulateur3D />} />
        <Route path="/dashboard-etat" element={<DashboardEtat />} />
        <Route path="/permis-maritimes" element={<PermisMaritimes />} />
        <Route path="/badges" element={<Badges />} />
        <Route path="/simulateur-entretien" element={<SimulateurEntretien />} />
        <Route path="/simulateur-drone" element={<SimulateurDrone />} />
        <Route path="/jumeau-entrepot" element={<JumeauEntrepot />} />
        <Route path="/jumeau-conteneur" element={<JumeauConteneur />} />
        <Route path="/formation-scene" element={<FormationScene />} />
        <Route path="/ecosysteme-metiers" element={<EcosystemeMetiers />} />
        <Route path="/erp" element={<ERP />} />
        <Route path="/tms" element={<TMS />} />
        <Route path="/administration" element={<Administration />} />
        <Route path="/service-hub" element={<ServiceHub />} />
        <Route path="/fintech" element={<Fintech />} />
        <Route path="/open-data" element={<OpenData />} />
        <Route path="/sos-maritime" element={<SOSMaritime />} />
        <Route path="/anti-pertes" element={<AntiPertes />} />
        <Route path="/prix-temps-reel" element={<PrixTempsReel />} />
        <Route path="/detection-inn" element={<DetectionINN />} />
        <Route path="/conducteur" element={<Conducteur />} />
        <Route path="/marketplace-avance" element={<MarketplaceAvance />} />
        <Route path="/reseau-pro" element={<ReseauPro />} />
        <Route path="/jumeau-flotte" element={<JumeauFlotte />} />
        <Route path="/jumeau-navire" element={<JumeauNavire />} />
        <Route path="/demandes-distribuees" element={<DemandesDistribuees />} />
        <Route path="/marche-algues" element={<MarcheAlgues />} />
        <Route path="/recyclage-marin" element={<RecyclageMarin />} />
        <Route path="/credits-carbone" element={<CreditsCarbone />} />
        <Route path="/microcredit" element={<Microcredit />} />
        <Route path="/assurance-climat" element={<AssuranceClimat />} />
        <Route path="/maintenance-predictive" element={<MaintenancePredictive />} />
        <Route path="/avatars-lipsync" element={<AvatarsLipsync />} />
        <Route path="/drones-peche" element={<DronesPeche />} />
        <Route path="/ia-anti-gaspillage" element={<IAAntiGaspillage />} />
        <Route path="/conversion-auto" element={<ConversionAuto />} />
        <Route path="/analyse-qualite-ia" element={<AnalyseQualiteIA />} />
        <Route path="/jumeau-stock-3d" element={<JumeauStock3D />} />
        <Route path="/drones-logistique" element={<DronesLogistique />} />
        <Route path="/drones-surveillance" element={<DronesSurveillance />} />
        <Route path="/usine-production" element={<UsineProduction />} />
        <Route path="/usine-qualite-haccp" element={<UsineQualiteHACCP />} />
        <Route path="/usine-tracabilite" element={<UsineTracabilite />} />
        <Route path="/hotel-menu" element={<HotelMenuIngenierie />} />
        <Route path="/hotel-approvisionnement" element={<HotelApprovisionnement />} />
        <Route path="/hotel-evenements" element={<HotelEvenements />} />
        <Route path="/hotel-prevision-menu" element={<HotelPrevisionMenu />} />
        <Route path="/hotel-tracabilite-haccp" element={<HotelTracabiliteHACCP />} />
        <Route path="/hotel-commandes-fournisseurs" element={<HotelCommandesFournisseurs />} />
        <Route path="/industries" element={<IndustriesHub />} />
        <Route path="/industries/:id" element={<IndustrieHub />} />
        <Route path="/recrutement-rh" element={<RecrutementRH />} />
        <Route path="/diamniadio-hub" element={<DiamniadioHub />} />
        <Route path="/heritage-transmission" element={<HeritageTransmission />} />
        <Route path="/industries-boutique" element={<IndustriesBoutique />} />
        <Route path="/ecom" element={<EcommerceCatalogue />} />
        <Route path="/espace-client" element={<ClientRoute><EspaceClient /></ClientRoute>} />
        <Route path="/conseiller-ia" element={<ClientRoute><ConseillerIA /></ClientRoute>} />
        <Route path="/ecom/produit/:id" element={<EcommerceProduct />} />
        <Route path="/ecom/panier" element={<EcommerceCart />} />
        <Route path="/ecom/checkout" element={<EcommerceCheckout />} />
        <Route path="/ecom/mes-commandes" element={<EcommerceMyOrders />} />
        <Route path="/ecom/vendeur" element={<ProfileRoute roles={["vendeur","mareyeur","pecheur","usine","marches","entreprise"]}><EcommerceSellerDashboard /></ProfileRoute>} />
        <Route path="/espace-transporteur" element={<Navigate to="/espace-transporteur/missions" replace />} />
        <Route path="/espace-transporteur/:section" element={<ProfileRoute roles={["transporteur"]}><EspaceTransporteur /></ProfileRoute>} />
        <Route path="/administration-centrale" element={<Navigate to="/administration-centrale/statistiques" replace />} />
        <Route path="/administration-centrale/:section" element={<ProfileRoute roles={["admin_central"]}><AdministrationCentrale /></ProfileRoute>} />
        <Route path="/entreprise-b2b" element={<BusinessRoute><EntrepriseB2B /></BusinessRoute>} />
        <Route path="/entreprise-b2b/:section" element={<BusinessRoute><EntrepriseB2B /></BusinessRoute>} />
        <Route path="/trouver-transporteur" element={<TrouverTransporteur />} />
        <Route path="/admin-moderation" element={<AdminModeration />} />
        <Route path="/talents" element={<TalentsAnnuaire />} />
        <Route path="/talents/:id" element={<TalentProfile />} />
        <Route path="/reseau-regional" element={<ReseauRegional />} />
        <Route path="/vendeurs-ambulants" element={<VendeursAmbulants />} />
        <Route path="/camion-frigorifique" element={<CamionFrigorifique />} />
        <Route path="/livraison-instantanee" element={<LivraisonInstantanee />} />
        <Route path="/audit-log" element={<AuditLog />} />
        <Route path="/recompenses" element={<Recompenses />} />
        <Route path="/parrainage" element={<Parrainage />} />
        <Route path="/ambassadeurs" element={<Ambassadeurs />} />
        <Route path="/geofence-alerts" element={<GeofenceAlerts />} />
        <Route path="/facturation" element={<Facturation />} />
        <Route path="/tontine" element={<Tontine />} />
        <Route path="/parametres-navigation" element={<NavigationSettings />} />
        <Route path="/alertes" element={<AlertsCenter />} />
        <Route path="/jeu-labyrinthe" element={<JeuLabyrinthe />} />
        <Route path="/preparation-culinaire" element={<PreparationCulinaire />} />
        <Route path="/mon-compte" element={<MonCompte />} />
        <Route path="/reseau-regional/:regionId/3d" element={<Region3D />} />
      </Route>
<Route path="/index.html" element={<Navigate replace to="/"/>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NotificationsProvider>
      <AuditLogProvider>
      <CartProvider>
        <EcommerceProvider>
        <FishTradeProvider>
        <IndustryHubProvider>
        <FavoritesProvider>
          <ChatProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <CartDrawer />
              <ChatDrawer />
              <BrowserRouter>
                <NavigationModeProvider>
                  <AppRoutes />
                  <FloatingActionButton />
                  <NavigationLauncher />
                  <TilaChat />
                </NavigationModeProvider>
              </BrowserRouter>
            </TooltipProvider>
          </ChatProvider>
        </FavoritesProvider>
        </IndustryHubProvider>
        </FishTradeProvider>
        </EcommerceProvider>
      </CartProvider>
      </AuditLogProvider>
      </NotificationsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
