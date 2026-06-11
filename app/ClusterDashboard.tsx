"use client";
import { useState, useEffect } from "react";
import { CLUSTERS, getAreasByCluster } from "./clusters";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const C = {
  navy: "#08244A", blue: "#2365C4", blueLt: "#EEF4FC",
  bg: "#f0f4fa", white: "#ffffff", border: "#e2e8f0",
  text: "#0f172a", textSm: "#64748b", textXs: "#94a3b8",
  green: "#4ABF4C", red: "#EA0F33",
};

const MONTHS = [
  { value: "01", label: "Janeiro" }, { value: "02", label: "Fevereiro" },
  { value: "03", label: "Marco" }, { value: "04", label: "Abril" },
  { value: "05", label: "Maio" }, { value: "06", label: "Junho" },
  { value: "07", label: "Julho" }, { value: "08", label: "Agosto" },
  { value: "09", label: "Setembro" }, { value: "10", label: "Outubro" },
  { value: "11", label: "Novembro" }, { value: "12", label: "Dezembro" },
];

interface AreaStats {
  area: string;
  totalPontos: number;
  veiculos: number;
  kmTotal: number;
  velMedia: number;
  diasAtivos: number;
}

export default function ClusterDashboard() {
  const [cluster, setCluster] = useState("BR01");
  const [year, setYear] = useState("2026");
  const [month, setMonth] = useState("05");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<AreaStats[]>([]);
  const [totais, setTotais] = useState<any>(null);

  async function carregar() {
    setLoading(true);
    try {
      const areas = getAreasByCluster(cluster);
      const res = await fetch(`${BASE}/vehicles/utilization?cluster=${cluster}&year=${year}&month=${month}`);
      const json = await res.json();
      const data = json.data || [];

      const porArea: Record<string, any[]> = {};
      for (const p of data) {
        const area = areas.find(a => (p.grupo || "").startsWith(a)) || "Outro";
        if (!porArea[area]) porArea[area] = [];
        porArea[area].push(p);
      }

      const areaStats: AreaStats[] = areas.map(area => {
        const pts = porArea[area] || [];
        const veiculos = new Set(pts.map((p: any) => p.veiculo)).size;
        const vels = pts.filter((p: any) => p.velocidade > 0).map((p: any) => p.velocidade);
        const velMedia = vels.length ? Math.round(vels.reduce((a: number, b: number) => a + b, 0) / vels.length) : 0;
        const dias = new Set(pts.map((p: any) => p.data)).size;
        const kmTotal = pts.length > 0 ? Math.round(pts.reduce((s: number, p: any) => s + (Number(p.km_rodado_mes) || 0), 0) / Math.max(veiculos, 1)) : 0;
        return { area, totalPontos: pts.length, veiculos, kmTotal, velMedia, diasAtivos: dias };
      });

      setStats(areaStats);
      setTotais({
        veiculos: new Set(data.map((p: any) => p.veiculo)).size,
        pontos: data.length,
        velMedia: data.filter((p: any) => p.velocidade > 0).length > 0
          ? Math.round(data.filter((p: any) => p.velocidade > 0).reduce((s: number, p: any) => s + p.velocidade, 0) / data.filter((p: any) => p.velocidade > 0).length)
          : 0,
        diasAtivos: new Set(data.map((p: any) => p.data)).size,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { carregar(); }, [cluster, year, month]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Inter, sans-serif" }}>
      {/* Filtros */}
      <div style={{ background: C.white, borderBottom: `1px solid ${C.border}`, padding: "16px 28px", display: "flex", gap: 16, alignItems: "flex-end", flexWrap: "wrap" }}>
        {[
          { label: "Cluster", content: (
            <select value={cluster} onChange={e => setCluster(e.target.value)}
              style={{ padding: "8px 12px", border: `1px solid ${C.border}`, borderRadius: 7, fontSize: 13, background: "#EEF4FC", color: C.blue, fontWeight: 600, outline: "none" }}>
              {Object.keys(CLUSTERS).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )},
          { label: "Ano", content: (
            <select value={year} onChange={e => setYear(e.target.value)}
              style={{ padding: "8px 12px", border: `1px solid ${C.border}`, borderRadius: 7, fontSize: 13, outline: "none" }}>
              {["2026","2025","2024"].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          )},
          { label: "Mes", content: (
            <select value={month} onChange={e => setMonth(e.target.value)}
              style={{ padding: "8px 12px", border: `1px solid ${C.border}`, borderRadius: 7, fontSize: 13, outline: "none" }}>
              {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          )},
        ].map(f => (
          <div key={f.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.textSm, textTransform: "uppercase", letterSpacing: ".5px" }}>{f.label}</span>
            {f.content}
          </div>
        ))}
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>

        {/* KPIs totais do cluster */}
        {totais && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
            {[
              { label: "Cluster", value: cluster, unit: "" },
              { label: "Veiculos Ativos", value: totais.veiculos, unit: "veic." },
              { label: "Velocidade Media", value: totais.velMedia, unit: "km/h" },
              { label: "Dias com Atividade", value: totais.diasAtivos, unit: "dias" },
              { label: "Registros GPS", value: totais.pontos.toLocaleString("pt-BR"), unit: "pts" },
            ].map(k => (
              <div key={k.label} style={{ background: C.white, borderRadius: 10, padding: "18px 20px", border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 10, color: C.textXs, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".4px", marginBottom: 6 }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.navy }}>{k.value} <span style={{ fontSize: 12, fontWeight: 400, color: C.textSm }}>{k.unit}</span></div>
              </div>
            ))}
          </div>
        )}

        {/* Tabela por área */}
        <div style={{ background: C.white, borderRadius: 12, border: `1px solid ${C.border}`, overflow: "hidden" }}>
          <div style={{ padding: "18px 24px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, color: C.text, fontSize: 15 }}>Desempenho por Area — {cluster}</div>
              <div style={{ fontSize: 12, color: C.textSm, marginTop: 2 }}>{getAreasByCluster(cluster).length} areas no cluster</div>
            </div>
            {loading && <div style={{ fontSize: 12, color: C.blue }}>Carregando...</div>}
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.navy }}>
                {["Area", "Veiculos", "Vel. Media", "Dias Ativos", "Registros GPS"].map(h => (
                  <th key={h} style={{ padding: "11px 16px", textAlign: "left", color: "#fff", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".3px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.map((s, i) => (
                <tr key={s.area} style={{ background: i % 2 === 0 ? C.white : "#f8fafc", borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 16px", fontWeight: 700, color: C.blue }}>{s.area}</td>
                  <td style={{ padding: "12px 16px", color: C.text }}>{s.veiculos}</td>
                  <td style={{ padding: "12px 16px", color: C.text }}>{s.velMedia} km/h</td>
                  <td style={{ padding: "12px 16px", color: C.text }}>{s.diasAtivos}</td>
                  <td style={{ padding: "12px 16px", color: C.textSm }}>{s.totalPontos.toLocaleString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}