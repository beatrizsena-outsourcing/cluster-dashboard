export const CLUSTERS: Record<string, { label: string; areas: string[] }> = {
  BR01: { label: "BR01", areas: ["A1.1","A1.2","A1.3"] },
  BR02: { label: "BR02", areas: ["A2.1","A2.2","A2.3","A2.4","A2.5","A2.6"] },
  BR03: { label: "BR03", areas: ["A3.1","A3.2","A3.3","A3.4","A3.5","A3.6"] },
  BR04: { label: "BR04", areas: ["A4", "BLADES", "INSPECOES", "SERVICES IMPROVEMENT", "MAIN COMPONENTS"] },
  BR05: { label: "BR05", areas: ["A5.1","A5.2","A5.3","A5.4","A5.5"] },
};

export const CLUSTER_NAMES = Object.keys(CLUSTERS) as (keyof typeof CLUSTERS)[];

export function getAreasByCluster(cluster: string): string[] {
  return CLUSTERS[cluster]?.areas ?? [];
}

export function getClusterByArea(area: string): string | null {
  for (const [cluster, { areas }] of Object.entries(CLUSTERS)) {
    if (areas.some(a => area.startsWith(a))) return cluster;
  }
  return null;
}