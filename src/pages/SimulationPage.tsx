"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Play, RotateCcw, Wind, Droplets, Gauge, Cloud } from "lucide-react";
import MapContainer from "@/components/MapContainer";

export const SimulationPage = () => {
  const { t } = useTranslation();
  const [rainfall, setRainfall] = useState(50);
  const [windSpeed, setWindSpeed] = useState(30);
  const [duration, setDuration] = useState(6);
  const [isRunning, setIsRunning] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);

  const runSimulation = () => {
    setIsRunning(true);
    setShowHeatmap(true);
    // Simulate API call
    setTimeout(() => {
      setIsRunning(false);
    }, 3000);
  };

  const resetSimulation = () => {
    setRainfall(50);
    setWindSpeed(30);
    setDuration(6);
    setShowHeatmap(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 h-[calc(100vh-5rem)]">
      {/* Control Panel */}
      <div className="lg:col-span-1 space-y-6 overflow-y-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">{t("simulation.title")}</h1>
          <p className="text-muted-foreground">{t("simulation.description")}</p>
        </motion.div>

        {/* Scenario Controls */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 space-y-6"
        >
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Droplets className="w-5 h-5 text-[#ff6f00]" />
            Scenario Parameters
          </h2>

          {/* Rainfall */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Cloud className="w-4 h-4" />
                Rainfall Intensity
              </label>
              <span className="text-sm text-[#0ea5a4] font-semibold">{rainfall} mm/h</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={rainfall}
              onChange={(e) => setRainfall(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #0ea5a4 0%, #0ea5a4 ${rainfall}%, #3a3a3a ${rainfall}%, #3a3a3a 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Light</span>
              <span>Heavy</span>
            </div>
          </div>

          {/* Wind Speed */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Wind className="w-4 h-4" />
                Wind Speed
              </label>
              <span className="text-sm text-[#0ea5a4] font-semibold">{windSpeed} km/h</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={windSpeed}
              onChange={(e) => setWindSpeed(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #ff6f00 0%, #ff6f00 ${windSpeed}%, #3a3a3a ${windSpeed}%, #3a3a3a 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Calm</span>
              <span>Storm</span>
            </div>
          </div>

          {/* Duration */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Gauge className="w-4 h-4" />
                Simulation Duration
              </label>
              <span className="text-sm text-[#0ea5a4] font-semibold">{duration} hours</span>
            </div>
            <input
              type="range"
              min="1"
              max="24"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${(duration / 24) * 100}%, #3a3a3a ${(duration / 24) * 100}%, #3a3a3a 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>1h</span>
              <span>24h</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={runSimulation}
              disabled={isRunning}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                isRunning
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-[#0ea5a4] text-white hover:bg-[#0ea5a4]/90"
              }`}
            >
              <Play className="w-4 h-4" />
              {isRunning ? "Running..." : "Run Simulation"}
            </button>
            <button
              onClick={resetSimulation}
              className="px-4 py-3 bg-card border border-border rounded-lg hover:bg-muted transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Prediction Results */}
        {showHeatmap && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
          >
            <h2 className="text-xl font-semibold text-foreground mb-4">Prediction Results</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <span className="text-sm font-medium">High Risk Zones</span>
                <span className="text-lg font-bold text-red-500">8</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <span className="text-sm font-medium">Medium Risk Zones</span>
                <span className="text-lg font-bold text-amber-500">15</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <span className="text-sm font-medium">Low Risk Zones</span>
                <span className="text-lg font-bold text-green-500">42</span>
              </div>
              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground mb-2">Estimated Impact:</p>
                <p className="text-sm">• 12,000 people in flood risk areas</p>
                <p className="text-sm">• 8 hospitals may be affected</p>
                <p className="text-sm">• 3 major evacuation routes needed</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <h2 className="text-xl font-semibold text-foreground mb-4">Heatmap Legend</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 rounded" style={{ backgroundColor: "#dc2626" }} />
              <span className="text-sm">Critical Risk (80-100%)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 rounded" style={{ backgroundColor: "#f59e0b" }} />
              <span className="text-sm">High Risk (60-80%)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 rounded" style={{ backgroundColor: "#ff6f00" }} />
              <span className="text-sm">Medium Risk (40-60%)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 rounded" style={{ backgroundColor: "#0ea5a4" }} />
              <span className="text-sm">Low Risk (20-40%)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-4 rounded" style={{ backgroundColor: "#10b981" }} />
              <span className="text-sm">Minimal Risk (0-20%)</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Map Visualization */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="lg:col-span-2 bg-card/50 backdrop-blur-sm border border-border rounded-2xl overflow-hidden"
      >
        <MapContainer showHeatmap={showHeatmap} />
      </motion.div>
    </div>
  );
};