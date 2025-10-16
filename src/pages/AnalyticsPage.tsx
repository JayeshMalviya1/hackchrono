"use client";

import { useTranslation } from "react-i18next";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";
import { TrendingUp, Download, AlertTriangle, Users, Clock, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const incidentData = [
  { zone: "North", flood: 12, fire: 5, health: 8 },
  { zone: "South", flood: 8, fire: 9, health: 6 },
  { zone: "East", flood: 15, fire: 3, health: 12 },
  { zone: "West", flood: 6, fire: 7, health: 9 },
  { zone: "Central", flood: 10, fire: 11, health: 7 },
];

const rainfallData = [
  { time: "00:00", rainfall: 5 },
  { time: "04:00", rainfall: 12 },
  { time: "08:00", rainfall: 25 },
  { time: "12:00", rainfall: 38 },
  { time: "16:00", rainfall: 45 },
  { time: "20:00", rainfall: 32 },
  { time: "24:00", rainfall: 20 },
];

const resourceData = [
  { name: "Ambulances", value: 35 },
  { name: "Fire Trucks", value: 25 },
  { name: "Rescue Teams", value: 20 },
  { name: "Medical Staff", value: 20 },
];

const COLORS = ["#0ea5a4", "#ff6f00", "#f59e0b", "#dc2626"];

export const AnalyticsPage = () => {
  const { t } = useTranslation();

  const handleExport = (type: string) => {
    console.log(`Exporting ${type}...`);
    // Placeholder for export functionality
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">{t("analytics.title")}</h1>
          <p className="text-muted-foreground">{t("analytics.description")}</p>
        </div>
        <button
          onClick={() => handleExport("all")}
          className="flex items-center gap-2 px-4 py-2 bg-[#042a5f] text-white rounded-lg hover:bg-[#042a5f]/90 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export All
        </button>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: "Avg Response Time", value: "8.5 min", change: "-12%", positive: true },
          { icon: AlertTriangle, label: "Incidents (7d)", value: "142", change: "+8%", positive: false },
          { icon: Users, label: "Evacuated", value: "89%", change: "+5%", positive: true },
          { icon: TrendingUp, label: "Resource Utilization", value: "76%", change: "+3%", positive: true },
        ].map((kpi, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <kpi.icon className="w-8 h-8 text-[#ff6f00]" />
              <span className={`text-sm font-semibold ${kpi.positive ? "text-green-500" : "text-red-500"}`}>
                {kpi.change}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-foreground">{kpi.value}</h3>
            <p className="text-sm text-muted-foreground mt-1">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rainfall Area Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-foreground">Rainfall Trend (24h)</h2>
            <button
              onClick={() => handleExport("rainfall")}
              className="text-sm text-[#0ea5a4] hover:underline"
            >
              Export CSV
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={rainfallData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip
                contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333" }}
                labelStyle={{ color: "#fff" }}
              />
              <Area type="monotone" dataKey="rainfall" stroke="#0ea5a4" fill="#0ea5a4" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Incidents by Zone Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-foreground">Incidents by Zone</h2>
            <button
              onClick={() => handleExport("incidents")}
              className="text-sm text-[#0ea5a4] hover:underline"
            >
              Export CSV
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={incidentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="zone" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip
                contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333" }}
                labelStyle={{ color: "#fff" }}
              />
              <Legend />
              <Bar dataKey="flood" fill="#0ea5a4" />
              <Bar dataKey="fire" fill="#ff6f00" />
              <Bar dataKey="health" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Resource Allocation Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-foreground">Resource Allocation</h2>
            <button
              onClick={() => handleExport("resources")}
              className="text-sm text-[#0ea5a4] hover:underline"
            >
              Export CSV
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={resourceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {resourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Incident Summary Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-foreground">Recent Incidents</h2>
            <button className="text-sm text-[#0ea5a4] hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="pb-2 text-muted-foreground">Time</th>
                  <th className="pb-2 text-muted-foreground">Type</th>
                  <th className="pb-2 text-muted-foreground">Zone</th>
                  <th className="pb-2 text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { time: "14:32", type: "Flood", zone: "East", status: "Active" },
                  { time: "13:15", type: "Fire", zone: "Central", status: "Resolved" },
                  { time: "12:08", type: "Health", zone: "North", status: "Active" },
                  { time: "11:45", type: "Flood", zone: "South", status: "Resolved" },
                ].map((incident, idx) => (
                  <tr key={idx} className="border-b border-border/50">
                    <td className="py-3 text-sm">{incident.time}</td>
                    <td className="py-3 text-sm">{incident.type}</td>
                    <td className="py-3 text-sm">{incident.zone}</td>
                    <td className="py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          incident.status === "Active"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        {incident.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};