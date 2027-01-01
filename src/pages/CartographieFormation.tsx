import { useCallback, useState, useRef } from "react";
import {
  ReactFlow, addEdge, useNodesState, useEdgesState, Controls, MiniMap, Background, BackgroundVariant,
  type Connection, type Node, type Edge, Handle, Position, type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Award, Briefcase, MapPin, TrendingUp, Users, Plus, Trash2, GripVertical } from "lucide-react";
import { motion, AnimatePresence, Reorder } from "framer-motion";

// ─── Custom Nodes ────────────────────────────────────────────
function FormationNode({ data }: { data: any }) {
  return (
    <div className="rounded-xl border-2 border-blue-400 bg-white px-4 py-3 shadow-lg min-w-[180px]">
      <Handle type="target" position={Position.Top} className="!bg-blue-500" />
      <div className="flex items-center gap-2 mb-1"><GraduationCap className="h-4 w-4 text-blue-600" /><span className="text-xs font-bold text-blue-600">FORMATION</span></div>
      <p className="text-sm font-semibold text-gray-800">{data.label}</p>
      {data.region && <p className="text-xs text-gray-500 mt-1">📍 {data.region}</p>}
      {data.participants && <p className="text-xs text-gray-500">{data.participants} apprenants</p>}
      <Handle type="source" position={Position.Bottom} className="!bg-blue-500" />
    </div>
  );
}
function ModuleNode({ data }: { data: any }) {
  return (
    <div className="rounded-xl border-2 border-emerald-400 bg-white px-4 py-3 shadow-lg min-w-[160px]">
      <Handle type="target" position={Position.Top} className="!bg-emerald-500" />
      <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-emerald-600" /><span className="text-xs font-bold text-emerald-600">MODULE</span></div>
      <p className="text-sm font-semibold text-gray-800">{data.label}</p>
      {data.duration && <p className="text-xs text-gray-500">⏱ {data.duration}</p>}
      <Handle type="source" position={Position.Bottom} className="!bg-emerald-500" />
    </div>
  );
}
function CertificationNode({ data }: { data: any }) {
  return (
    <div className="rounded-xl border-2 border-amber-400 bg-white px-4 py-3 shadow-lg min-w-[160px]">
      <Handle type="target" position={Position.Top} className="!bg-amber-500" />
      <div className="flex items-center gap-2 mb-1"><Award className="h-4 w-4 text-amber-600" /><span className="text-xs font-bold text-amber-600">CERTIFICATION</span></div>
      <p className="text-sm font-semibold text-gray-800">{data.label}</p>
      <Handle type="source" position={Position.Bottom} className="!bg-amber-500" />
    </div>
  );
}
function MetierNode({ data }: { data: any }) {
  return (
    <div className="rounded-xl border-2 border-purple-400 bg-white px-4 py-3 shadow-lg min-w-[160px]">
      <Handle type="target" position={Position.Top} className="!bg-purple-500" />
      <div className="flex items-center gap-2 mb-1"><Briefcase className="h-4 w-4 text-purple-600" /><span className="text-xs font-bold text-purple-600">DÉBOUCHÉ</span></div>
      <p className="text-sm font-semibold text-gray-800">{data.label}</p>
      {data.salaire && <p className="text-xs text-gray-500">💰 {data.salaire}</p>}
      <Handle type="source" position={Position.Bottom} className="!bg-purple-500" />
    </div>
  );
}

const nodeTypes = { formation: FormationNode, module: ModuleNode, certification: CertificationNode, metier: MetierNode };

const initialNodes: Node[] = [
  { id: "f1", type: "formation", position: { x: 50, y: 0 }, data: { label: "Pêche Artisanale Durable", region: "Dakar", participants: 120 } },
  { id: "f2", type: "formation", position: { x: 450, y: 0 }, data: { label: "Transformation Halieutique", region: "Saint-Louis", participants: 85 } },
  { id: "f3", type: "formation", position: { x: 850, y: 0 }, data: { label: "Navigation & Sécurité", region: "Casamance", participants: 65 } },
  { id: "m1", type: "module", position: { x: 0, y: 150 }, data: { label: "Techniques de Pêche", duration: "40h" } },
  { id: "m2", type: "module", position: { x: 220, y: 150 }, data: { label: "Gestion des Stocks", duration: "30h" } },
  { id: "m3", type: "module", position: { x: 400, y: 150 }, data: { label: "Chaîne du Froid", duration: "25h" } },
  { id: "m4", type: "module", position: { x: 620, y: 150 }, data: { label: "Hygiène HACCP", duration: "20h" } },
  { id: "m5", type: "module", position: { x: 820, y: 150 }, data: { label: "GPS & Sondeur", duration: "35h" } },
  { id: "m6", type: "module", position: { x: 1040, y: 150 }, data: { label: "Sécurité en Mer", duration: "15h" } },
  { id: "c1", type: "certification", position: { x: 80, y: 310 }, data: { label: "Certificat Pêcheur Pro" } },
  { id: "c2", type: "certification", position: { x: 480, y: 310 }, data: { label: "Certification HACCP" } },
  { id: "c3", type: "certification", position: { x: 880, y: 310 }, data: { label: "Brevet Navigation" } },
  { id: "d1", type: "metier", position: { x: 0, y: 460 }, data: { label: "Capitaine de Pirogue", salaire: "250k-400k CFA/mois" } },
  { id: "d2", type: "metier", position: { x: 280, y: 460 }, data: { label: "Mareyeur Certifié", salaire: "300k-600k CFA/mois" } },
  { id: "d3", type: "metier", position: { x: 560, y: 460 }, data: { label: "Chef Transformation", salaire: "350k-500k CFA/mois" } },
  { id: "d4", type: "metier", position: { x: 840, y: 460 }, data: { label: "Officier de Navigation", salaire: "400k-700k CFA/mois" } },
];

const initialEdges: Edge[] = [
  { id: "e-f1-m1", source: "f1", target: "m1", animated: true, style: { stroke: "#3b82f6" } },
  { id: "e-f1-m2", source: "f1", target: "m2", animated: true, style: { stroke: "#3b82f6" } },
  { id: "e-f2-m3", source: "f2", target: "m3", animated: true, style: { stroke: "#10b981" } },
  { id: "e-f2-m4", source: "f2", target: "m4", animated: true, style: { stroke: "#10b981" } },
  { id: "e-f3-m5", source: "f3", target: "m5", animated: true, style: { stroke: "#8b5cf6" } },
  { id: "e-f3-m6", source: "f3", target: "m6", animated: true, style: { stroke: "#8b5cf6" } },
  { id: "e-m1-c1", source: "m1", target: "c1", style: { stroke: "#f59e0b" } },
  { id: "e-m2-c1", source: "m2", target: "c1", style: { stroke: "#f59e0b" } },
  { id: "e-m3-c2", source: "m3", target: "c2", style: { stroke: "#f59e0b" } },
  { id: "e-m4-c2", source: "m4", target: "c2", style: { stroke: "#f59e0b" } },
  { id: "e-m5-c3", source: "m5", target: "c3", style: { stroke: "#f59e0b" } },
  { id: "e-m6-c3", source: "m6", target: "c3", style: { stroke: "#f59e0b" } },
  { id: "e-c1-d1", source: "c1", target: "d1", style: { stroke: "#a855f7" } },
  { id: "e-c1-d2", source: "c1", target: "d2", style: { stroke: "#a855f7" } },
  { id: "e-c2-d2", source: "c2", target: "d2", style: { stroke: "#a855f7" } },
  { id: "e-c2-d3", source: "c2", target: "d3", style: { stroke: "#a855f7" } },
  { id: "e-c3-d4", source: "c3", target: "d4", style: { stroke: "#a855f7" } },
];

const regionStats = [
  { region: "Dakar", centres: 12, apprenants: 450, taux: "87%" },
  { region: "Saint-Louis", centres: 8, apprenants: 280, taux: "82%" },
  { region: "Casamance", centres: 6, apprenants: 190, taux: "79%" },
  { region: "Thiès", centres: 5, apprenants: 150, taux: "85%" },
];

// ─── Available modules for drag-and-drop ────────────────────
interface DragModule {
  id: string;
  label: string;
  type: "module" | "certification";
  duration?: string;
}

const availableModules: DragModule[] = [
  { id: "avail-1", label: "Techniques de Pêche", type: "module", duration: "40h" },
  { id: "avail-2", label: "Gestion des Stocks", type: "module", duration: "30h" },
  { id: "avail-3", label: "Chaîne du Froid", type: "module", duration: "25h" },
  { id: "avail-4", label: "Hygiène HACCP", type: "module", duration: "20h" },
  { id: "avail-5", label: "GPS & Sondeur", type: "module", duration: "35h" },
  { id: "avail-6", label: "Sécurité en Mer", type: "module", duration: "15h" },
  { id: "avail-7", label: "Mécanique Moteur", type: "module", duration: "30h" },
  { id: "avail-8", label: "Aquaculture de Base", type: "module", duration: "45h" },
  { id: "avail-9", label: "Certificat Pêcheur Pro", type: "certification" },
  { id: "avail-10", label: "Certification HACCP", type: "certification" },
  { id: "avail-11", label: "Brevet Navigation", type: "certification" },
  { id: "avail-12", label: "Certification Aquacole", type: "certification" },
];

export default function CartographieFormation() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedView, setSelectedView] = useState<"parcours" | "constructeur">("parcours");

  // Drag-and-drop personal path builder
  const [myModules, setMyModules] = useState<DragModule[]>([]);
  const totalHours = myModules.reduce((s, m) => s + parseInt(m.duration || "0"), 0);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const addToPath = (mod: DragModule) => {
    if (!myModules.find((m) => m.id === mod.id)) {
      setMyModules((prev) => [...prev, mod]);
    }
  };

  const removeFromPath = (id: string) => {
    setMyModules((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Cartographie des Formations</h1>
          <p className="text-muted-foreground">Parcours, certifications et débouchés du secteur halieutique</p>
        </div>
        <div className="flex gap-2">
          <Button variant={selectedView === "parcours" ? "default" : "outline"} size="sm" onClick={() => setSelectedView("parcours")}>Parcours</Button>
          <Button variant={selectedView === "constructeur" ? "default" : "outline"} size="sm" onClick={() => setSelectedView("constructeur")}>Mon Parcours</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {regionStats.map((r) => (
          <Card key={r.region}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2"><MapPin className="h-4 w-4 text-primary" /><span className="font-semibold text-sm">{r.region}</span></div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><p className="text-muted-foreground">Centres</p><p className="font-bold text-foreground">{r.centres}</p></div>
                <div><p className="text-muted-foreground">Apprenants</p><p className="font-bold text-foreground">{r.apprenants}</p></div>
              </div>
              <Badge variant="secondary" className="mt-2 text-xs">Taux: {r.taux}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedView === "parcours" ? (
        <>
          {/* React Flow */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Formation → Modules → Certifications → Débouchés
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div style={{ height: 550 }}>
                <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} nodeTypes={nodeTypes} fitView className="bg-gray-50">
                  <Controls />
                  <MiniMap nodeColor={(n) => {
                    if (n.type === "formation") return "#3b82f6";
                    if (n.type === "module") return "#10b981";
                    if (n.type === "certification") return "#f59e0b";
                    return "#a855f7";
                  }} />
                  <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
                </ReactFlow>
              </div>
            </CardContent>
          </Card>
          {/* Legend */}
          <div className="flex flex-wrap gap-4 text-sm">
            {[{ color: "bg-blue-500", label: "Formations" }, { color: "bg-emerald-500", label: "Modules" }, { color: "bg-amber-500", label: "Certifications" }, { color: "bg-purple-500", label: "Débouchés" }].map((l) => (
              <div key={l.label} className="flex items-center gap-2"><div className={`h-3 w-3 rounded-full ${l.color}`} /><span className="text-muted-foreground">{l.label}</span></div>
            ))}
          </div>
        </>
      ) : (
        /* ─── Personal path builder with drag-and-drop ─── */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Available modules */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />Modules Disponibles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
              {availableModules.map((mod) => {
                const isAdded = myModules.find((m) => m.id === mod.id);
                return (
                  <motion.button
                    key={mod.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => addToPath(mod)}
                    disabled={!!isAdded}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${isAdded ? "border-muted bg-muted/50 opacity-50" : mod.type === "module" ? "border-emerald-300 hover:border-emerald-500 bg-emerald-50" : "border-amber-300 hover:border-amber-500 bg-amber-50"}`}
                  >
                    {mod.type === "module" ? <TrendingUp className="h-4 w-4 text-emerald-600" /> : <Award className="h-4 w-4 text-amber-600" />}
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{mod.label}</p>
                      {mod.duration && <p className="text-xs text-muted-foreground">⏱ {mod.duration}</p>}
                    </div>
                    {!isAdded && <Plus className="h-4 w-4 text-muted-foreground" />}
                  </motion.button>
                );
              })}
            </CardContent>
          </Card>

          {/* My path */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />Mon Parcours Personnalisé
                <Badge className="ml-auto">{totalHours}h total</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {myModules.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Cliquez sur les modules à gauche pour construire votre parcours</p>
                </div>
              ) : (
                <Reorder.Group axis="y" values={myModules} onReorder={setMyModules} className="space-y-2">
                  {myModules.map((mod, i) => (
                    <Reorder.Item key={mod.id} value={mod}>
                      <motion.div layout className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-grab active:cursor-grabbing ${mod.type === "module" ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
                        <GripVertical className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs font-bold text-muted-foreground w-6">{i + 1}</span>
                        {mod.type === "module" ? <TrendingUp className="h-4 w-4 text-emerald-600" /> : <Award className="h-4 w-4 text-amber-600" />}
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-foreground">{mod.label}</p>
                          {mod.duration && <p className="text-xs text-muted-foreground">⏱ {mod.duration}</p>}
                        </div>
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => removeFromPath(mod.id)}>
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}
              {myModules.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <h4 className="font-semibold text-sm text-foreground mb-2">📊 Résumé du parcours</h4>
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div><p className="text-muted-foreground">Modules</p><p className="font-bold text-lg text-foreground">{myModules.filter((m) => m.type === "module").length}</p></div>
                    <div><p className="text-muted-foreground">Certifications</p><p className="font-bold text-lg text-foreground">{myModules.filter((m) => m.type === "certification").length}</p></div>
                    <div><p className="text-muted-foreground">Heures</p><p className="font-bold text-lg text-foreground">{totalHours}h</p></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
