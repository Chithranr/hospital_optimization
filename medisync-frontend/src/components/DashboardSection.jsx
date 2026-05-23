import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const sampleBedData = [
  { hospital_name: 'Apollo Hospital', utilization: 72 },
  { hospital_name: 'Fortis Hospital', utilization: 83 },
  { hospital_name: 'Manipal Hospital', utilization: 68 },
  { hospital_name: 'CityCare Medical', utilization: 76 },
  { hospital_name: 'Narayana Health', utilization: 75 },
];

const sampleLoadData = [
  { hospital_name: 'Apollo Hospital', load: 72, icu: 28 },
  { hospital_name: 'Fortis Hospital', load: 83, icu: 16 },
  { hospital_name: 'Manipal Hospital', load: 68, icu: 34 },
  { hospital_name: 'CityCare Medical', load: 76, icu: 12 },
  { hospital_name: 'Narayana Health', load: 75, icu: 22 },
];

const sampleSeverityData = [
  { name: 'Critical', value: 18 },
  { name: 'Medium', value: 42 },
  { name: 'Low', value: 10 },
];

const sampleVentilatorData = [
  { hospital_name: 'Apollo Hospital', ventilators: 12 },
  { hospital_name: 'Fortis Hospital', ventilators: 6 },
  { hospital_name: 'Manipal Hospital', ventilators: 10 },
  { hospital_name: 'CityCare Medical', ventilators: 4 },
  { hospital_name: 'Narayana Health', ventilators: 9 },
];

const colors = ['#ef4444', '#f59e0b', '#10b981'];

const ChartCard = ({ title, children, className = '' }) => (
  <motion.div whileHover={{ y: -5 }} className={`premium-card p-6 backdrop-blur-sm border border-gray-100 ${className}`}>
    <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
    {children}
  </motion.div>
);

export default function DashboardSection() {
  const [bedData, setBedData] = useState(sampleBedData);
  const [loadData, setLoadData] = useState(sampleLoadData);
  const [severityData, setSeverityData] = useState(sampleSeverityData);
  const [ventilatorData, setVentilatorData] = useState(sampleVentilatorData);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let controller = new AbortController();

    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/analytics', { signal: controller.signal });
        if (!response.ok) {
          throw new Error('Analytics service unavailable');
        }
        const payload = await response.json();
        const data = payload.data || {};

        const icu = data.icu_utilization?.breakdown || [];
        const load = data.hospital_load || [];
        const severity = data.severity_distribution || {};
        const equipment = data.equipment_usage || [];

        setBedData(
          icu.length
            ? icu.map((item) => ({ hospital_name: item.hospital_name, utilization: item.hospital_load_percentage }))
            : sampleBedData
        );

        setLoadData(
          load.length
            ? load.map((item) => ({ hospital_name: item.hospital_name, load: item.hospital_load_percentage, icu: item.available_icu_beds }))
            : sampleLoadData
        );

        setSeverityData(
          Object.keys(severity).length
            ? Object.entries(severity).map(([name, value]) => ({ name, value }))
            : sampleSeverityData
        );

        setVentilatorData(
          equipment.length
            ? equipment.map((item) => ({ hospital_name: item.hospital_name, ventilators: item.ventilators }))
            : sampleVentilatorData
        );

        setLastUpdated(new Date());
        setError('');
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to fetch live analytics; showing fallback sample data.');
        }
      }
    };

    fetchAnalytics();
    const interval = window.setInterval(fetchAnalytics, 8000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  return (
    <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Live Dashboard Preview</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">Hospital command center with real-time monitoring and analytics.</p>
          {lastUpdated && <p className="mt-3 text-sm text-gray-500">Last updated at {lastUpdated.toLocaleTimeString()}</p>}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }} viewport={{ once: true }} className="grid grid-cols-1 gap-6 xl:grid-cols-2 mb-6">
          <ChartCard title="ICU Utilization">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={bedData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hospital_name" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="utilization" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Hospital Load">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={loadData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hospital_name" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Bar dataKey="load" fill="#0f766e" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }} viewport={{ once: true }} className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <ChartCard title="Emergency Severity">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={severityData} innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 space-y-3 text-sm text-gray-600">
              {severityData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                    {entry.name}
                  </span>
                  <span className="font-semibold text-gray-900">{entry.value}</span>
                </div>
              ))}
            </div>
          </ChartCard>

          <ChartCard title="Ventilator Usage" className="xl:col-span-2">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={ventilatorData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hospital_name" stroke="#6b7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Bar dataKey="ventilators" fill="#2563eb" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </motion.div>
      </div>
    </motion.section>
  );
}
