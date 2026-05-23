import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, AlertCircle, TrendingUp } from 'lucide-react';

const alertStyleMap = {
  Critical: {
    panel: 'border-red-500/30 bg-red-50',
    badge: 'bg-red-500/10 text-red-700',
    icon: 'text-red-600',
  },
  Medium: {
    panel: 'border-yellow-500/30 bg-yellow-50',
    badge: 'bg-yellow-500/10 text-yellow-700',
    icon: 'text-yellow-600',
  },
  Low: {
    panel: 'border-emerald-500/30 bg-emerald-50',
    badge: 'bg-emerald-500/10 text-emerald-700',
    icon: 'text-emerald-600',
  },
};

const AlertCard = ({ alert }) => {
  const style = alertStyleMap[alert.priority_level] || alertStyleMap.Low;

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -4 }}
      className={`premium-card overflow-hidden border-l-4 border-slate-200 ${style.panel} p-6 shadow-lg shadow-slate-200/20`}
    >
      <div className="flex items-start gap-4">
        <div className={`mt-1 rounded-2xl p-3 ${style.badge}`}>
          {alert.priority_level === 'Critical' && <AlertTriangle className={`w-6 h-6 ${style.icon}`} />}
          {alert.priority_level === 'Medium' && <AlertCircle className={`w-6 h-6 ${style.icon}`} />}
          {alert.priority_level === 'Low' && <TrendingUp className={`w-6 h-6 ${style.icon}`} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-slate-950/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.26em] text-slate-700">
              {alert.priority_level}
            </span>
            <span className="text-xs text-slate-500">{alert.hospital_name}</span>
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">{alert.alert_type}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{alert.alert_message}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
        <span>{new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Live</span>
      </div>
    </motion.div>
  );
};

const fallbackAlerts = [
  {
    alert_id: 1,
    hospital_name: 'Apollo Hospital',
    alert_type: 'ICU Capacity Critical',
    alert_message: 'Only 5 beds remaining available.',
    priority_level: 'Critical',
    created_at: new Date().toISOString(),
  },
  {
    alert_id: 2,
    hospital_name: 'Fortis Hospital',
    alert_type: 'Ventilator Shortage',
    alert_message: 'Stock depleting rapidly, reorder recommended.',
    priority_level: 'Medium',
    created_at: new Date().toISOString(),
  },
  {
    alert_id: 3,
    hospital_name: 'CityCare Medical',
    alert_type: 'Staff Overload Alert',
    alert_message: 'Current workload exceeds recommended levels.',
    priority_level: 'Medium',
    created_at: new Date().toISOString(),
  },
];

export default function EmergencyAlertsSection() {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let controller = new AbortController();

    const fetchAlerts = async () => {
      try {
        const response = await fetch('/api/alerts', { signal: controller.signal });
        if (!response.ok) {
          throw new Error('Alert service unavailable');
        }
        const result = await response.json();
        const alertData = Array.isArray(result.data) ? result.data : [];
        setAlerts(alertData.slice(0, 6));
        setLastUpdated(new Date());
        setError('');
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load live alerts. Showing sample data.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlerts();
    const interval = window.setInterval(fetchAlerts, 6000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  const activeAlerts = alerts.length > 0 ? alerts : fallbackAlerts;
  const totals = activeAlerts.reduce(
    (acc, item) => {
      const level = item.priority_level || 'Low';
      if (level === 'Critical') acc.critical += 1;
      else if (level === 'Medium') acc.medium += 1;
      else acc.low += 1;
      return acc;
    },
    { critical: 0, medium: 0, low: 0 }
  );

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="py-20 bg-slate-50 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <div className="mb-4 inline-flex items-center justify-center rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-700">
            ⚠ Live emergency alerts
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-950 mb-4">
            Real-time Emergency Alerts
          </h2>
          <p className="mx-auto max-w-3xl text-lg text-slate-600">
            Instant notifications of critical resource warnings, ICU capacity trends, and live hospital surge updates.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            {isLoading ? 'Loading live alerts...' : `Updated at ${lastUpdated?.toLocaleTimeString() || 'now'}`}
          </p>
        </motion.div>

        {error && (
          <div className="mb-8 rounded-3xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {activeAlerts.slice(0, 3).map((alert) => (
            <AlertCard key={alert.alert_id || alert.alert_type} alert={alert} />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          viewport={{ once: true }}
          className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
        >
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Critical</p>
            <p className="mt-3 text-4xl font-semibold text-red-600">{totals.critical}</p>
            <p className="mt-2 text-sm text-slate-500">Critical priority alerts</p>
          </div>
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Medium</p>
            <p className="mt-3 text-4xl font-semibold text-yellow-600">{totals.medium}</p>
            <p className="mt-2 text-sm text-slate-500">Medium priority alerts</p>
          </div>
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Low</p>
            <p className="mt-3 text-4xl font-semibold text-emerald-600">{totals.low}</p>
            <p className="mt-2 text-sm text-slate-500">Low priority telemetry events</p>
          </div>
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Status</p>
            <p className="mt-3 text-4xl font-semibold text-slate-900">Live</p>
            <p className="mt-2 text-sm text-slate-500">Updated {lastUpdated ? lastUpdated.toLocaleTimeString() : 'now'}</p>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
