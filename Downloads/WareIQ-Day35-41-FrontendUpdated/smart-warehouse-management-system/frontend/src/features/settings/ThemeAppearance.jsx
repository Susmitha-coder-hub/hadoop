import React from 'react';
import { SettingsCard, SettingsSection, Toggle, SettingsSlider } from '../../components/settings/SettingsComponents';
import { Palette, Moon, Sun, Monitor, Layers, Type, Zap, Layout } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../components/settings/SettingsComponents';

const ThemeAppearance = () => {
  const { 
    theme, setTheme, 
    accentColor, setAccentColor,
    fontFamily, setFontFamily,
    fontSize, setFontSize,
    animationIntensity, setAnimationIntensity,
    glassmorphism, setGlassmorphism
  } = useTheme();

  const accents = [
    { name: 'Teal', color: '#14B8A6' },
    { name: 'Blue', color: '#3B82F6' },
    { name: 'Indigo', color: '#6366F1' },
    { name: 'Rose', color: '#F43F5E' },
    { name: 'Amber', color: '#F59E0B' },
  ];

  const fonts = [
    { name: 'Inter (Default)', value: 'Inter' },
    { name: 'Outfit (Futuristic)', value: 'Outfit' },
    { name: 'Roboto (System)', value: 'Roboto' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsCard title="Visual Mode" icon={Monitor}>
          <div className="grid grid-cols-3 gap-4">
            {[
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTheme(mode.id)}
                className={cn(
                  "flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all duration-300",
                  theme === mode.id 
                    ? "bg-primary/10 border-primary text-primary neon-border" 
                    : "bg-background border-border text-text-secondary hover:border-primary/50"
                )}
              >
                <mode.icon size={24} />
                <span className="text-xs font-bold">{mode.label}</span>
              </button>
            ))}
          </div>
        </SettingsCard>

        <SettingsCard title="Accent Color" icon={Palette}>
          <div className="flex flex-wrap gap-4 py-2">
            {accents.map((accent) => (
              <button
                key={accent.name}
                onClick={() => setAccentColor(accent.color)}
                className="group relative flex flex-col items-center gap-2"
              >
                <div 
                  className={cn(
                    "w-10 h-10 rounded-full border-4 transition-all duration-300",
                    accentColor === accent.color ? "border-white dark:border-slate-700 scale-110 shadow-lg" : "border-transparent opacity-60"
                  )}
                  style={{ backgroundColor: accent.color }}
                />
                <span className="text-[10px] font-bold uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">{accent.name}</span>
              </button>
            ))}
          </div>
        </SettingsCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SettingsCard title="Layout Density" icon={Layout}>
          <div className="space-y-4 pt-2">
            {['Compact', 'Comfortable', 'Spacious'].map(d => (
              <div key={d} className="flex items-center justify-between">
                 <span className="text-sm">{d}</span>
                 <input 
                  type="radio" 
                  name="density" 
                  defaultChecked={d === 'Comfortable'}
                  onChange={() => toast.success(`Layout density set to ${d}`)}
                  className="w-4 h-4 text-primary bg-white border-border focus:ring-primary focus:ring-2"
                />
              </div>
            ))}
          </div>
        </SettingsCard>

        <SettingsCard title="Animations & Effects" icon={Zap} className="lg:col-span-2">
          <div className="space-y-6">
            <SettingsSlider 
              label="UI Transition Intensity" 
              value={animationIntensity} 
              unit="%" 
              onChange={(val) => setAnimationIntensity(val)} 
            />
            <div className="grid grid-cols-2 gap-4">
               <Toggle 
                label="Glassmorphism Effects" 
                enabled={glassmorphism} 
                onChange={(val) => setGlassmorphism(val)} 
               />
               <Toggle label="Neon Glows" enabled={true} onChange={() => toast.success('Neon Glows toggled')} />
               <Toggle label="3D Transforms" enabled={true} onChange={() => toast.success('3D Transforms toggled')} />
               <Toggle label="Micro-interactions" enabled={true} onChange={() => toast.success('Micro-interactions toggled')} />
            </div>
          </div>
        </SettingsCard>
      </div>

      <SettingsCard title="Typography" icon={Type}>
        <div className="flex flex-col md:flex-row gap-8">
           <div className="flex-1 space-y-4">
             <div className="space-y-2">
                <label className="text-xs font-bold text-text-secondary uppercase">Font Family</label>
                <select 
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="glass-input w-full bg-white text-sm"
                >
                  {fonts.map(f => (
                    <option key={f.value} value={f.value}>{f.name}</option>
                  ))}
                </select>
             </div>
             <SettingsSlider 
              label="Base Font Size" 
              value={fontSize} 
              min={12} max={20} 
              unit="px" 
              onChange={(val) => setFontSize(val)} 
             />
           </div>
           
           <div className="flex-1 p-6 rounded-2xl bg-white border border-border">
             <div className="text-xs font-bold text-text-secondary uppercase mb-4">Live Preview</div>
             <div className="space-y-3" style={{ fontFamily: fontFamily, fontSize: `${fontSize}px` }}>
               <h4 className="font-bold" style={{ fontSize: `${fontSize * 1.5}px` }}>The future of Warehousing</h4>
               <p className="text-text-secondary leading-relaxed">
                 WareIQ uses AI-driven logistics to optimize every square inch of your storage space.
               </p>
             </div>
           </div>
        </div>
      </SettingsCard>
    </div>
  );
};

export default ThemeAppearance;
