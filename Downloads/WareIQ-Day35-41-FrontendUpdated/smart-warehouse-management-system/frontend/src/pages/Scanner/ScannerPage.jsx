import { motion } from "framer-motion";
import { Package, Truck } from "lucide-react";
import { useState } from "react";
import DispatchScanFlow from "../../../features/scanner/DispatchScanFlow";
import InventoryScanFlow from "../../../features/scanner/InventoryScanFlow";

const tabs = [
  { id: "inventory", label: "Inventory", icon: Package, component: InventoryScanFlow },
  { id: "dispatch", label: "Dispatch", icon: Truck, component: DispatchScanFlow }
];

export default function ScannerPage() {
  const [activeTab, setActiveTab] = useState("inventory");
  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || InventoryScanFlow;

  return (
    <div className="min-h-screen bg-background">
      {/* Tab Navigation */}
      <div className="border-b border-border bg-surface px-3 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <nav className="flex space-x-1 rounded-lg bg-background p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "text-textSecondary hover:bg-surface hover:text-textPrimary"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        <ActiveComponent />
      </motion.div>
    </div>
  );
}