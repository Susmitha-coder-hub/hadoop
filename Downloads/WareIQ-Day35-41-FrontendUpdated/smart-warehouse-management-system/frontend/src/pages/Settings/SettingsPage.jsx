import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SettingsLayout from '../../layouts/SettingsLayout';
import ProfileSettings from '../../features/settings/ProfileSettings';
import WarehouseConfig from '../../features/settings/WarehouseConfig';
import AIAutomationSettings from '../../features/settings/AIAutomationSettings';
import { wareiqApi } from '../../services/wareiqApi';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await wareiqApi.settingsSnapshot();
        if (isMounted) setSettings(data);
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.detail || 'Unable to load settings from backend.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadSettings();
    const refreshTimer = window.setInterval(loadSettings, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':   return <ProfileSettings profile={settings?.profile} loading={loading} error={error} />;
      case 'warehouse': return <WarehouseConfig config={settings?.warehouse} loading={loading} error={error} />;
      case 'ai':        return <AIAutomationSettings aiConfig={settings?.ai} loading={loading} error={error} />;
      default:          return <ProfileSettings profile={settings?.profile} loading={loading} error={error} />;
    }
  };

  return (
    <SettingsLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="pb-20"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </SettingsLayout>
  );
};

export default SettingsPage;
