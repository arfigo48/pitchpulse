"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type TeamData = {
  name: string;
  attack: number;
  defence: number;
};

type MatchData = {
  home: string;
  away: string;
  pH: number;
  pD: number;
  pA: number;
};

type Props = {
  teams?: TeamData[];
  match?: MatchData;
};

export default function DataVisualization({ teams = [], match }: Props) {
  return (
    <section className="visualization-section">
      <div className="section-heading">
        <div>
          <span className="section-kicker">DATA VISUALIZATION / 07</span>
          <h2>Data, dalam perspektif.</h2>
          <p>Visualisasi statistik berdasarkan data yang tersedia.</p>
        </div>
      </div>

      <div className="visualization-grid">
        <div className="visualization-panel">
          <div className="visualization-panel-heading">
            <span>01 / CLUB COMPARISON</span>
            <h3>Rating klub</h3>
          </div>

          {teams.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={teams} margin={{ top: 12, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid stroke="#393a34" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#99988f", fontSize: 11 }} />
                <YAxis domain={[0, "auto"]} tick={{ fill: "#99988f", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: "#191a17",
                    border: "1px solid #393a34",
                    color: "#eeeae1",
                  }}
                />
                <Bar dataKey="attack" name="Serangan" fill="#e76b4b" />
                <Bar dataKey="defence" name="Pertahanan" fill="#b8b1a2" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="visualization-empty">
              Data klub belum dipilih. Grafik akan tampil setelah data tersedia.
            </p>
          )}
        </div>

        <div className="visualization-panel">
          <div className="visualization-panel-heading">
            <span>02 / MATCH PROBABILITY</span>
            <h3>Probabilitas pertandingan</h3>
          </div>

          {match ? (
            <>
              <p className="visualization-match-title">
                {match.home} <span>vs</span> {match.away}
              </p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={[
                    { outcome: "Home", probability: match.pH },
                    { outcome: "Draw", probability: match.pD },
                    { outcome: "Away", probability: match.pA },
                  ]}
                  margin={{ top: 15, right: 12, left: -18, bottom: 8 }}
                >
                  <CartesianGrid stroke="#393a34" vertical={false} />
                  <XAxis dataKey="outcome" tick={{ fill: "#99988f", fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#99988f", fontSize: 11 }} />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, "Probabilitas"]}
                    contentStyle={{
                      background: "#191a17",
                      border: "1px solid #393a34",
                      color: "#eeeae1",
                    }}
                  />
                  <Bar dataKey="probability" name="Probabilitas" fill="#e76b4b" />
                </BarChart>
              </ResponsiveContainer>
            </>
          ) : (
            <p className="visualization-empty">
              Pilih pertandingan untuk melihat distribusi probabilitas.
            </p>
          )}
        </div>
      </div>

      <p className="visualization-disclaimer">
        Visualisasi mengikuti data yang diberikan oleh aplikasi. Grafik tidak
        menggantikan data statistik aktual yang belum tersedia.
      </p>
    </section>
  );
}
