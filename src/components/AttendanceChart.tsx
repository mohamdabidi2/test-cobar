"use client";
import Image from "next/image";
import {
  BarChart,
  Bar,
  Rectangle,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Composant pour afficher un graphique de présence avec design moderne
const AttendanceChart = ({
  data,
}: {
  data: { name: string; present: number; absent: number }[];
}) => {
  return (
    <ResponsiveContainer width="100%" height="90%">
      <BarChart width={500} height={300} data={data} barSize={24}>
        <defs>
          <linearGradient id="presentGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
            <stop offset="100%" stopColor="#059669" stopOpacity={1} />
          </linearGradient>
          <linearGradient id="absentGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity={1} />
            <stop offset="100%" stopColor="#dc2626" stopOpacity={1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis
          dataKey="name"
          axisLine={false}
          tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
          tickLine={false}
        />
        <YAxis
          axisLine={false}
          tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            borderRadius: "12px",
            border: "none",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            padding: "12px"
          }}
          cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
          formatter={(value: number, name: string) => {
            if (name === "present") {
              return [value, "✅ Présent"];
            }
            if (name === "absent") {
              return [value, "❌ Absent"];
            }
            return [value, name];
          }}
          labelFormatter={(label: string) => `📅 ${label}`}
        />
        <Legend
          align="center"
          verticalAlign="top"
          wrapperStyle={{ paddingTop: "10px", paddingBottom: "30px", fontWeight: 600 }}
          formatter={(value: string) => {
            if (value === "present") return "✅ Présent";
            if (value === "absent") return "❌ Absent";
            return value;
          }}
          iconType="circle"
        />
        <Bar
          dataKey="present"
          fill="url(#presentGradient)"
          radius={[12, 12, 0, 0]}
        />
        <Bar
          dataKey="absent"
          fill="url(#absentGradient)"
          radius={[12, 12, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default AttendanceChart;
