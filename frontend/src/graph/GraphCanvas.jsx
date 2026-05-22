import { useEffect, useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";
import { deriveGraph } from "@/utils/mockData";
import { toScore } from "@/utils/format";

function CyberNode({ data, selected }) {
  const tones = {
    cluster: "border-danger/35 bg-danger/12 text-danger",
    domain: "border-primary/35 bg-primary/12 text-primary",
    ip: "border-warning/35 bg-warning/12 text-warning",
    fingerprint: "border-success/35 bg-success/12 text-success",
    entity: "border-border/15 bg-surface/60 text-foreground",
  };

  return (
    <div
      className={cn(
        "min-w-36 rounded-xl border px-4 py-3 shadow-panel backdrop-blur-xl transition",
        tones[data.type] || tones.entity,
        selected && "scale-[1.02] shadow-glow",
      )}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-border/70 !bg-surface" />
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-border/70 !bg-surface" />
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-current shadow-glow" />
        <span className="text-[11px] font-semibold uppercase tracking-normal opacity-80">{data.type}</span>
      </div>
      <strong className="mt-2 block truncate font-display text-sm text-foreground">{data.label}</strong>
      {typeof data.score === "number" ? (
        <span className="mt-1 block text-xs text-muted-foreground">score {toScore(data.score)}</span>
      ) : null}
    </div>
  );
}

const nodeTypes = { cyber: CyberNode };

function toFlowGraph(graph) {
  const source = graph?.nodes?.length ? graph : deriveGraph([]);
  const centerX = 340;
  const centerY = 220;
  const nodes = source.nodes.map((node, index) => {
    const angle = (index / Math.max(source.nodes.length, 1)) * Math.PI * 2;
    const radius = node.type === "cluster" ? 70 : 210 + (index % 3) * 28;
    return {
      id: node.id,
      type: "cyber",
      position: {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      },
      data: node,
    };
  });

  const edges = source.edges.map((edge, index) => ({
    id: edge.id || `${edge.source}-${edge.target}-${index}`,
    source: edge.source,
    target: edge.target,
    label: edge.relation,
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed, color: "var(--color-primary)" },
    style: {
      stroke: index % 3 === 0 ? "var(--color-danger)" : "var(--color-primary)",
      strokeOpacity: 0.52,
      strokeWidth: 1.7,
    },
    labelStyle: { fill: "var(--color-muted)", fontSize: 10 },
    labelBgStyle: { fill: "var(--color-chart-tooltip-bg)" },
  }));

  return { nodes, edges };
}

export default function GraphCanvas({ graph, className }) {
  const prepared = useMemo(() => toFlowGraph(graph), [graph]);
  const [nodes, setNodes, onNodesChange] = useNodesState(prepared.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(prepared.edges);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setNodes(prepared.nodes);
    setEdges(prepared.edges);
  }, [prepared, setEdges, setNodes]);

  const gridColor = "var(--color-chart-grid)";

  return (
    <div className={cn("glass-panel relative min-h-[560px] w-full overflow-hidden rounded-xl", className)}>
      <div className="absolute inset-0 cyber-grid opacity-10" />
      <div className="absolute inset-0 z-10">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, node) => setSelected(node.data)}
          onPaneClick={() => setSelected(null)}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.35}
          maxZoom={1.8}
        >
          <Background color={gridColor} gap={28} size={1} />
          <Controls className="!border-border/80 !bg-surface/90 !shadow-panel [&_button]:!border-border/80 [&_button]:!bg-transparent [&_button]:!text-foreground" />
          <MiniMap
            className="!border !border-border/80 !bg-surface/90"
            nodeColor={(node) => {
              if (node.data?.type === "cluster") return "var(--color-danger)";
              if (node.data?.type === "ip") return "var(--color-warning)";
              if (node.data?.type === "fingerprint") return "var(--color-success)";
              return "var(--color-primary)";
            }}
          />
        </ReactFlow>
      </div>

      {selected ? (
        <aside className="absolute right-4 top-4 z-20 w-[min(320px,calc(100%-32px))] rounded-xl border border-border/80 bg-background/90 p-4 shadow-panel backdrop-blur-xl">
          <Badge>{selected.type}</Badge>
          <h3 className="mt-3 font-display text-lg font-semibold text-foreground">{selected.label}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This entity is linked through similarity scoring, shared infrastructure, or behavioral fingerprint overlap.
          </p>
          {typeof selected.score === "number" ? (
            <div className="mt-4 rounded-lg border border-border/80 bg-surface/40 p-3">
              <span className="text-xs text-muted-foreground">Correlation score</span>
              <strong className="mt-1 block text-foreground">{toScore(selected.score)}%</strong>
            </div>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
