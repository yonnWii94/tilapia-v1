export interface SpeciesRepos {
  species: string;
  periods: ("repos" | "ouvert" | "")[];
}

export interface VMSAlert {
  id: string;
  vessel: string;
  time: string;
  message: string;
  severity: "danger" | "warning" | "info";
}

export interface Regulation {
  id: string;
  code: string;
  description: string;
  type: "interdit" | "restreint";
}

export interface ImpactData {
  species: string;
  regeneration: string;
  metric: string;
  color: string;
}

export const statsRepos = {
  especesRepos: 6,
  especesChange: "+2 ce mois",
  zonesActives: 12,
  couverture: "85%",
  regeneration: "+14.2%",
  regenChange: "+3.1% vs 2023",
  alertesVMS: 4,
  alerteStatus: "Intervention requise",
};

export const speciesCalendar: SpeciesRepos[] = [
  { species: "Thon Rouge", periods: ["ouvert", "ouvert", "ouvert", "repos", "repos", "repos", "ouvert", "ouvert", "ouvert", "ouvert", "ouvert", "ouvert"] },
  { species: "Poulpe", periods: ["", "", "", "", "repos", "repos", "repos", "", "", "", "", ""] },
  { species: "Sardinelle", periods: ["repos", "", "", "", "", "", "", "", "", "", "", ""] },
  { species: "Crevettes", periods: ["", "", "", "", "", "", "repos", "repos", "repos", "", "", ""] },
];

export const monthLabelsRepos = ["JAN", "FEV", "MAR", "AVR", "MAI", "JUI", "JUL", "AOU", "SEP", "OCT", "NOV", "DEC"];

export const zoneFilters = [
  { id: "all", label: "Toutes les zones" },
  { id: "nord", label: "Zone Nord (Saint-Louis)" },
  { id: "centre", label: "Zone Centre (Dakar/Thiès)" },
  { id: "sud", label: "Zone Sud (Casamance)" },
];

export const vmsAlerts: VMSAlert[] = [
  { id: "1", vessel: "Chalutier 'Goundam'", time: "14:22", message: "Incursion : Zone Repos Nord", severity: "danger" },
  { id: "2", vessel: "Navire Inconnu (AIS OFF)", time: "13:45", message: "Position suspecte : Large Joal", severity: "warning" },
  { id: "3", vessel: "Patrouille 'Fouladou'", time: "12:30", message: "Inspection en cours", severity: "info" },
];

export const impactData: ImpactData[] = [
  { species: "Sardinelle", regeneration: "+18%", metric: "Biomasse est.", color: "bg-emerald-500" },
  { species: "Poulpe", regeneration: "+12%", metric: "Densité moy.", color: "bg-blue-500" },
  { species: "Thon", regeneration: "+4.5%", metric: "Zone Dakar", color: "bg-rose-500" },
];

export const regulations: Regulation[] = [
  { id: "1", code: "Loi 2024-03-REP", description: "Interdiction totale de pêche industrielle en zone de repos.", type: "interdit" },
  { id: "2", code: "Pêche Artisanale", description: "Quota restreint (-50%) durant les 15 premiers jours.", type: "restreint" },
];
