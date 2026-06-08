import React from 'react';
import Card from './Card';

const DashboardCharts = ({ stats }) => {
  const flow = stats?.inventoryFlow?.length ? stats.inventoryFlow : [0];
  const processedPercent = stats?.processedPercent ?? 0;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card title="Inventory Flow" subtitle="Outwards vs Inwards (Last 7 days)">
        <div className="h-64 flex items-end justify-between gap-2 pt-8">
          {flow.map((val, i) => (
            <div key={i} className="flex-1 bg-background rounded-t-lg relative group">
              <div 
                className="absolute bottom-0 left-0 right-0 bg-primary/40 rounded-t-lg group-hover:bg-primary/60 transition-all cursor-pointer" 
                style={{ height: `${val}%` }} 
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-4 px-2">
          {flow.map((_, index) => (
            <span key={index} className="text-[10px] uppercase font-bold text-text-secondary">#{index + 1}</span>
          ))}
        </div>
      </Card>

      <Card title="Order Distribution" subtitle="Current fulfillment progress">
        <div className="h-64 flex items-center justify-center pt-8">
          <div className="relative w-48 h-48 rounded-full border-[12px] border-primary/5 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-[12px] border-t-primary border-r-primary border-transparent -rotate-45" />
            <div className="text-center">
              <p className="text-3xl font-bold text-text-primary underline decoration-primary/30">{processedPercent}%</p>
              <p className="text-[10px] font-bold text-text-secondary uppercase">Processed</p>
            </div>
          </div>
        </div>
        <div className="flex justify-center gap-6 mt-4">
          {['Dispatched', 'Open'].map(day => (
            <span key={day} className="text-[10px] uppercase font-bold text-text-secondary">{day}</span>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DashboardCharts;
