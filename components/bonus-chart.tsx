"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface BonusChartProps {
  topBonus: number;
  lowBonus: number;
}

export function BonusChart({ topBonus, lowBonus }: BonusChartProps) {
  const data = [
    {
      name: "Top Group",
      value: topBonus,
      fill: "var(--chart-2)",
    },
    {
      name: "Low Group",
      value: lowBonus,
      fill: "var(--chart-1)",
    },
  ];

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={true}
            vertical={false}
            stroke="var(--border)"
          />
          <XAxis
            type="number"
            tickFormatter={(value) => `£${value}`}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "var(--foreground)", fontSize: 13 }}
            axisLine={{ stroke: "var(--border)" }}
            width={85}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(260 10% 17%)",
              border: "1px solid hsl(260 10% 28%)",
              borderRadius: "8px",
              color: "hsl(0 0% 97%)",
            }}
            formatter={(value: number) => [`£${value.toFixed(2)}`, "Bonus"]}
            labelStyle={{ color: "hsl(0 0% 97%)" }}
            itemStyle={{ color: "hsl(0 0% 97%)" }}
            cursor={{ fill: "hsl(260 10% 22% / 0.5)" }}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={40}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
