import { useSelector } from 'react-redux';
import { 
  Package, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Bell,
  ArrowRight
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import TableWrapper from '../../components/ui/TableWrapper';
import KPICard from '../../components/ui/KPICard';
import DashboardCharts from '../../components/ui/DashboardCharts';
import { fetchDashboardStats } from '../../features/dashboard/dashboardSlice';
import { useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import { addScanUpdateListener, getRecentScanUpdates } from '../../utils/scanRealtime';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { stats, loading } = useSelector((state) => state.dashboard);
  const { user, role } = useSelector((state) => state.auth);
  const [scanActivity, setScanActivity] = useState(() => getRecentScanUpdates());

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  useEffect(() => {
    return addScanUpdateListener(() => {
      setScanActivity(getRecentScanUpdates());
      dispatch(fetchDashboardStats());
    });
  }, [dispatch]);

  const analyticsCards = [
    { 
      title: 'Total Stock', 
      value: stats?.totalStock?.toLocaleString() || '0', 
      icon: Package, 
      color: 'primary', 
      trend: 'up',
      trendValue: '+12.5%'
    },
    { 
      title: 'Low Stock Items', 
      value: stats?.lowStockItems || '0', 
      icon: AlertTriangle, 
      color: 'danger', 
      trend: 'up',
      trendValue: '+2'
    },
    { 
      title: 'Active Orders', 
      value: stats?.activeOrders || '0', 
      icon: Clock, 
      color: 'warning', 
      trend: 'up',
      trendValue: '+8%'
    },
    { 
      title: 'Reports Pending', 
      value: stats?.pendingReports || '0', 
      icon: CheckCircle2, 
      color: 'success', 
      trend: 'down',
      trendValue: '-15%'
    },
  ];

  const recentOrders = [
    ...scanActivity.map((scan) => ({
      id: scan.id,
      customer: scan.name || scan.sku,
      status: scan.action || 'Scan',
      amount: scan.quantity,
      time: new Date(scan.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    })),
    ...(stats?.recentActivity || []),
  ].slice(0, 4);

  if (loading && !stats) {
    return <div className="h-[60vh] flex items-center justify-center text-text-secondary font-medium animate-pulse">Initializing Dashboard Data...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <PageHeader 
        title={`Welcome back, ${user?.name || 'Commander'}`} 
        subtitle={`Role: ${role} | Monitoring 4 active zones in the warehouse.`}
        actions={
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
            <Bell size={18} />
            Notifications
          </Button>
        }
      />

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {analyticsCards.map((card, index) => (
          <KPICard key={index} {...card} />
        ))}
      </div>

      <DashboardCharts stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2">
          <Card 
            title="Realtime Activity" 
            subtitle="Barcode scans and latest order movement"
            headerAction={<Button variant="ghost" size="sm" className="text-primary">View All <ArrowRight size={16} className="ml-1" /></Button>}
          >
            <TableWrapper headers={['Order ID', 'Customer', 'Status', 'Amount', 'Time']}>
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-background/40 transition-colors">
                  <td className="px-6 py-4 font-bold text-text-primary">#{order.id}</td>
                  <td className="px-6 py-4 text-text-secondary">{order.customer}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={order.status}>
                      {order.status.toUpperCase()}
                    </StatusBadge>
                  </td>
                  <td className="px-6 py-4 font-semibold text-text-primary">₹{Number(order.amount || 0).toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4 text-xs text-text-secondary">{order.time}</td>
                </tr>
              ))}
            </TableWrapper>
          </Card>
        </div>

        {/* System Health / Notifications */}
        <div className="space-y-8">
          <Card title="Warehouse Activity" className="h-full">
            <div className="space-y-6">
              {(stats?.recentActivity || []).map((item, i, items) => (
                <div key={i} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-primary/10 group-hover:scale-125 transition-transform"></div>
                    {i !== items.length - 1 && <div className="w-0.5 flex-1 bg-border my-1"></div>}
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary font-medium tracking-wide">{item.time}</p>
                    <p className="text-sm font-semibold text-text-primary mt-0.5">{item.message}</p>
                    <p className="text-xs text-primary mt-1 opacity-80">{item.type}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="secondary" className="w-full mt-8" size="sm">
              View Activity Log
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
