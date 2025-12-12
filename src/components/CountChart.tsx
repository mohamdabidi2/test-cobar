"use client";
import Image from "next/image";
import {
  RadialBarChart,
  RadialBar,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Modern vibrant colors matching the educational theme
const CountChart = ({ boys, girls }: { boys: number; girls: number }) => {
  const data = [
    {
      name: "Total",
      count: boys + girls,
      fill: "url(#totalGradient)",
    },
    {
      name: "Filles",
      count: girls,
      fill: "url(#girlsGradient)",
    },
    {
      name: "Garçons",
      count: boys,
      fill: "url(#boysGradient)",
    },
  ];

  return (
    <div className="relative w-full h-[75%]">
      <ResponsiveContainer>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="40%"
          outerRadius="100%"
          barSize={32}
          data={data}
        >
          <defs>
            <linearGradient id="boysGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={1} />
            </linearGradient>
            <linearGradient id="girlsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ec4899" stopOpacity={1} />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity={1} />
            </linearGradient>
            <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity={1} />
              <stop offset="100%" stopColor="#cbd5e1" stopOpacity={1} />
            </linearGradient>
          </defs>
          <RadialBar
            background={{ fill: '#f1f5f9' }}
            dataKey="count"
            data={data}
            cornerRadius={16}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-medium">
        <Image
          src="/maleFemale.png"
          alt="Icône garçon/fille"
          width={50}
          height={50}
        />
      </div>
    </div>
  );
};

export default CountChart;
