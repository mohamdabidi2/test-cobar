"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Dot,
} from "recharts";

const GraphiqueFinancier = ({ data }: { data: { nom: string; revenu: number; depense: number }[] }) => {
  return (
    <ResponsiveContainer width="100%" height="90%">
      <LineChart
        width={500}
        height={300}
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
            <stop offset="100%" stopColor="#059669" stopOpacity={1} />
          </linearGradient>
          <linearGradient id="expenseGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity={1} />
            <stop offset="100%" stopColor="#dc2626" stopOpacity={1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="nom"
          axisLine={false}
          tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
          tickLine={false}
          tickMargin={10}
        />
        <YAxis
          axisLine={false}
          tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
          tickLine={false}
          tickMargin={20}
        />
        <Tooltip
          contentStyle={{
            borderRadius: "12px",
            border: "none",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            padding: "12px"
          }}
          formatter={(value: number, name: string) => {
            if (name === "revenu") return [`${value} TND`, "💰 Revenu"];
            if (name === "depense") return [`${value} TND`, "💸 Dépenses"];
            return [value, name];
          }}
          labelFormatter={(label: string) => `📅 ${label}`}
        />
        <Legend
          align="center"
          verticalAlign="top"
          wrapperStyle={{ paddingTop: "10px", paddingBottom: "30px", fontWeight: 600 }}
          formatter={(value: string) => {
            if (value === "revenu") return "💰 Revenu";
            if (value === "depense") return "💸 Dépenses";
            return value;
          }}
          iconType="circle"
        />
        <Line
          type="monotone"
          dataKey="revenu"
          stroke="url(#revenueGradient)"
          strokeWidth={4}
          name="Revenu"
          dot={{ fill: '#10b981', r: 6, strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 8, fill: '#059669' }}
        />
        <Line
          type="monotone"
          dataKey="depense"
          stroke="url(#expenseGradient)"
          strokeWidth={4}
          name="Dépense"
          dot={{ fill: '#f43f5e', r: 6, strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 8, fill: '#dc2626' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default GraphiqueFinancier;
