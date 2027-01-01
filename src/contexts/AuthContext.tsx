import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type UserRole = "pecheur" | "mareyeur" | "chef_quai" | "expert" | "usine" | "hotel" | "marches" | "entreprise" | "erp" | "client" | "transporteur" | "vendeur" | "admin_central";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  company?: string;
  avatar?: string;
  status?: string;
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (identifier: string, password: string, role: UserRole) => boolean;
  register: (data: RegisterData) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateProfile: (patch: Partial<User>) => void;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  company?: string;
}

export function profileHome(role?: UserRole) {
 return role === "mareyeur" ? "/espace-mareyeur" : role === "pecheur" ? "/espace-pecheur" : role === "client" ? "/espace-client" : role === "transporteur" ? "/espace-transporteur/missions" : role === "vendeur" ? "/ecom/vendeur" : role === "admin_central" ? "/administration-centrale/statistiques" : "/dashboard";
}

export function commerceSellerId(user?: Pick<User, "id" | "role"> | null) {
  if (!user) return "signed-out";
  return ["pecheur", "mareyeur", "vendeur"].includes(user.role) ? "s1" : user.id;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USERS: Record<UserRole, User> = {
  pecheur: { id: "1", name: "Moussa Diop", email: "moussa@peche.sn", phone: "771234567", role: "pecheur", company: "Pirogue Thiof" },
  mareyeur: { id: "2", name: "Aminata Sow", email: "aminata@maree.sn", phone: "776543210", role: "mareyeur", company: "Marée Fraîche SARL" },
  chef_quai: { id: "3", name: "Ibrahima Fall", email: "ibrahima@quai.sn", phone: "775551234", role: "chef_quai", company: "Port de Dakar" },
  expert: { id: "4", name: "Dr. Fatou Ndiaye", email: "fatou@isra.sn", phone: "778889999", role: "expert", company: "ISRA/CRODT" },
  usine: { id: "5", name: "Omar Ba", email: "omar@usine.sn", phone: "771112233", role: "usine", company: "Sénégal Seafood SA" },
  hotel: { id: "6", name: "Marie Dupont", email: "marie@hotel.sn", phone: "772223344", role: "hotel", company: "Teranga Beach Resort" },
  marches: { id: "7", name: "Awa Diallo", email: "awa@marche.sn", phone: "773334455", role: "marches", company: "Marché Sandaga" },
  entreprise: { id: "8", name: "Cheikh Mbaye", email: "cheikh@ent.sn", phone: "774445566", role: "entreprise", company: "PêcheTech Solutions" },
  erp: { id: "9", name: "Abdoulaye Diagne", email: "abdoulaye@erp.sn", phone: "775556677", role: "erp", company: "Halieutique Gestion SA" },
  transporteur: { id: "11", name: "Transporteur", email: "transport@demo.sn", phone: "", role: "transporteur" },
  vendeur: { id: "12", name: "Vendeur", email: "vendeur@demo.sn", phone: "", role: "vendeur" },
  admin_central: { id: "13", name: "Administration locale", email: "admin@demo.sn", phone: "", role: "admin_central" },
  client: { id: "10", name: "Khadija Sarr", email: "khadija@client.sn", phone: "776667788", role: "client" },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("auth_user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("auth_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("auth_user");
    }
  }, [user]);

  const login = (identifier: string, password: string, role: UserRole): boolean => {
    // Demo mode: accept any credentials
    const demoUser = DEMO_USERS[role];
    setUser({ ...demoUser, email: identifier || demoUser.email });
    return true;
  };

  const register = (data: RegisterData): boolean => {
    const newUser: User = {
      id: Date.now().toString(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role,
      company: data.company,
    };
    setUser(newUser);
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  const switchRole = (role: UserRole) => {
    setUser((cur) => (cur ? { ...cur, role } : cur));
  };

  const updateProfile = (patch: Partial<User>) => {
    setUser((cur) => (cur ? { ...cur, ...patch } : cur));
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, switchRole, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
