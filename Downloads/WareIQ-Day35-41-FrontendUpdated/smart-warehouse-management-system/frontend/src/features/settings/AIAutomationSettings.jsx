import { Activity, Brain, Database, Fingerprint, Lightbulb, LineChart, Lock, RefreshCw, Shield, TrendingUp, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, SettingsCard, SettingsSlider, Toggle } from '../../components/settings/SettingsComponents';

const GradientButton = ({ children, className, ...props }) => (
  <button
    className={`px-4 py-2 bg-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 ${className || ''}`}
    {...props}
  >
    {children}
  </button>
);

const formatDateTime = (value) => (value ? new Date(value).toLocaleString() : 'No backend activity yet');

const AIAutomationSettings = ({ aiConfig, loading, error }) => {
  const confidence = aiConfig?.average_confidence || 0;
  const bars = Array.from({ length: 20 }, (_, index) => {
    const wave = ((index % 5) + 1) * 8;
    return Math.max(8, Math.min(100, confidence - 18 + wave));
  });

  if (loading) {
    return <SettingsCard title="WareIQ AI Engine" icon={Brain}>Loading AI settings from backend...</SettingsCard>;
  }

  if (error) {
    return <SettingsCard title="WareIQ AI Engine" icon={Brain}><p className="text-sm text-rose-500">{error}</p></SettingsCard>;
  }

  return (
    <div className="space-y-6">
      <SettingsCard
        title="WareIQ AI Engine"
        description="Live predictive analytics status from backend data"
        icon={Brain}
        className="bg-white border-border"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Toggle
              label="Demand Forecasting"
              description={`${aiConfig?.forecast_count || 0} products included in forecast`}
              enabled={!!aiConfig?.demand_forecasting}
              onChange={() => {}}
            />
            <Toggle
              label="Smart Reorder System"
              description={`${aiConfig?.pending_purchase_orders || 0} draft purchase orders`}
              enabled={!!aiConfig?.smart_reorder}
              onChange={() => {}}
            />
            <Toggle
              label="AI Pick Routing"
              description={`${aiConfig?.pending_orders || 0} active orders can be routed`}
              enabled={!!aiConfig?.pick_routing}
              onChange={() => {}}
            />
          </div>

          <div className="p-6 rounded-2xl bg-background border border-border relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap size={64} className="text-primary" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
              <Activity size={14} /> System performance
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-2xl font-bold">{confidence}%</span>
                <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                  <TrendingUp size={12} /> Live
                </span>
              </div>
              <div className="text-[10px] text-text-secondary uppercase tracking-wider mb-2">Average Forecast Confidence</div>
              <div className="flex gap-1 h-8">
                {bars.map((height, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ delay: index * 0.03, duration: 0.6 }}
                    className="flex-1 bg-primary/40 rounded-t-sm"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </SettingsCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Forecasting Rules" icon={LineChart}>
          <div className="space-y-6">
            <SettingsSlider label="Prediction Confidence Level" value={aiConfig?.confidence_threshold || 0} unit="%" onChange={() => {}} />
            <div className="space-y-3">
              <label className="text-xs font-bold text-text-secondary uppercase">Forecast Window</label>
              <div className="flex gap-2">
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    className={cn(
                      'flex-1 py-2 px-4 rounded-xl border text-sm font-bold transition-all',
                      aiConfig?.forecast_range === days
                        ? 'bg-primary/10 border-primary text-primary neon-border'
                        : 'bg-white border-border'
                    )}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>
            <Toggle
              label="Continuous Learning Mode"
              description="Enabled when sales-history records exist"
              enabled={!!aiConfig?.learning_mode}
              onChange={() => {}}
            />
          </div>
        </SettingsCard>

        <SettingsCard title="Automation Approval" icon={Shield}>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex gap-4">
              <div className="p-2 h-fit rounded-lg bg-amber-500/10 text-amber-500">
                <Lock size={20} />
              </div>
              <div>
                <div className="text-sm font-bold">Manual Review Required</div>
                <div className="text-xs text-text-secondary">Draft purchase orders still require human sign-off.</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {[
                ['Draft POs', aiConfig?.pending_purchase_orders || 0],
                ['Active Order Routing', aiConfig?.pending_orders || 0],
                ['Scanner Sessions', aiConfig?.active_scanner_sessions || 0],
                ['Forecasted Products', aiConfig?.forecast_count || 0],
              ].map(([item, count]) => (
                <div key={item} className="flex items-center justify-between p-3 rounded-xl bg-background border border-border">
                  <span className="text-xs font-bold">{item}</span>
                  <span className="text-xs font-bold text-primary">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SettingsCard title="Model Training" icon={Database}>
          <div className="flex flex-col items-center py-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="mb-4 text-primary"
            >
              <RefreshCw size={40} />
            </motion.div>
            <div className="text-xs font-bold mb-1">Sales History Sync</div>
            <div className="text-[10px] text-text-secondary uppercase">{formatDateTime(aiConfig?.last_training_source)}</div>
          </div>
        </SettingsCard>

        <SettingsCard title="Insight Intensity" icon={Lightbulb}>
          <div className="space-y-4 pt-2">
            <SettingsSlider label="Forecast Coverage" value={aiConfig?.forecast_count || 0} max={Math.max(aiConfig?.forecast_count || 0, 1)} onChange={() => {}} />
            <Toggle label="Email Summaries" enabled={false} onChange={() => {}} />
          </div>
        </SettingsCard>

        <SettingsCard title="API Learning" icon={Fingerprint}>
          <div className="space-y-4 pt-2">
            <p className="text-[10px] text-text-secondary uppercase font-bold">Last scanner sync: {formatDateTime(aiConfig?.last_scanner_sync)}</p>
            <GradientButton className="w-full text-xs py-2" disabled>Backend Driven</GradientButton>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default AIAutomationSettings;
