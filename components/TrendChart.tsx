"use client";

import { useEffect, useRef } from "react";
import {
  Chart,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  CategoryScale,
  Tooltip,
} from "chart.js";

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler
);

interface TrendChartProps {
  labels: number[];
  chartPct: number[];
  avgRate: number;
  monthName: string;
}

export function TrendChart({ labels, chartPct, avgRate, monthName }: TrendChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const avgLine = labels.map(() => avgRate);

    chartRef.current = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Daily %",
            data: chartPct,
            borderColor: "rgba(238, 242, 255, 0.95)",
            backgroundColor: (context) => {
              const chart = context.chart;
              const { ctx: c, chartArea } = chart;
              if (!chartArea) return "rgba(238, 242, 255, 0.08)";
              const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              g.addColorStop(0, "rgba(238, 242, 255, 0.28)");
              g.addColorStop(1, "rgba(238, 242, 255, 0.02)");
              return g;
            },
            pointRadius: 0,
            pointHoverRadius: 4,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
          },
          {
            label: "Average",
            data: avgLine,
            borderColor: "#ff6b6b",
            backgroundColor: "transparent",
            pointRadius: 0,
            pointHoverRadius: 0,
            borderWidth: 1.5,
            tension: 0,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0c1627",
            borderColor: "rgba(79, 138, 255, 0.3)",
            borderWidth: 1,
            titleColor: "#8fa3c4",
            bodyColor: "#eef2ff",
            padding: 10,
            callbacks: {
              title: (items) => `${monthName} ${items[0]?.label ?? ""}`,
              label: (item) => {
                if (item.datasetIndex === 1) {
                  return ` Average: ${avgRate}%`;
                }
                return ` ${item.raw}% complete`;
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: "#4e6080",
              font: { size: 9 },
              maxTicksLimit: 16,
              autoSkip: true,
            },
            grid: { color: "rgba(79, 138, 255, 0.06)" },
            border: { color: "rgba(79, 138, 255, 0.1)" },
          },
          y: {
            min: 0,
            max: 100,
            ticks: {
              color: "#4e6080",
              font: { size: 9 },
              stepSize: 20,
              callback: (value) => `${value}%`,
            },
            grid: { color: "rgba(79, 138, 255, 0.06)" },
            border: { color: "rgba(79, 138, 255, 0.1)" },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chart created once per mount; month key remounts component
  }, []);

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = chartRef.current;
    chart.data.labels = labels;
    (chart.data.datasets[0] as { data: number[] }).data = chartPct;
    (chart.data.datasets[1] as { data: number[] }).data = labels.map(() => avgRate);
    chart.update("active");
  }, [labels, chartPct, avgRate]);

  return (
    <div className="chart-wrap">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Area chart showing daily habit completion percentage across the selected month"
      />
    </div>
  );
}
