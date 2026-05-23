import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Brain, AlertCircle, Zap, Share2, Map } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description, metric }) => (
  <motion.div
    whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)' }}
    className="relative premium-card p-8 backdrop-blur-sm border border-gray-100"
  >
    <motion.div
      whileHover={{ scale: 1.1, rotate: 5 }}
      className="w-14 h-14 bg-gradient-primary rounded-lg flex items-center justify-center mb-4"
    >
      <Icon className="w-7 h-7 text-white" />
    </motion.div>
    {metric && (
      <div className="absolute top-4 right-4 bg-white/80 text-sm font-semibold text-gray-800 px-3 py-1 rounded-full">
        {metric}
      </div>
    )}
    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </motion.div>
);

export default function FeaturesSection() {
  const [hospitalsCount, setHospitalsCount] = useState(null);
  const [alertsCount, setAlertsCount] = useState(null);
  const [icuTotal, setIcuTotal] = useState(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const [hRes, aRes, anRes] = await Promise.all([
          fetch('/api/hospitals'),
          fetch('/api/alerts'),
          fetch('/api/analytics'),
        ]);

        const hJson = hRes.ok ? await hRes.json() : null;
        const aJson = aRes.ok ? await aRes.json() : null;
        const anJson = anRes.ok ? await anRes.json() : null;

        if (!mounted) return;

        const hospitalsList = Array.isArray(hJson) ? hJson : hJson?.data || [];
        setHospitalsCount(hospitalsList.length || null);

        const alertsList = Array.isArray(aJson) ? aJson : aJson?.data || aJson || [];
        setAlertsCount(alertsList.length || alertsList?.length || null);

        const icu = anJson?.icu_utilization?.total_icu_beds ?? null;
        setIcuTotal(icu);
      } catch (e) {
        // ignore, keep demo text
      }
    };

    load();
  }, []);

  const features = [
    {
      icon: Activity,
      title: 'Real-time Monitoring',
      description: 'Live tracking of hospital resources, patient flow, and staff availability across all departments.',
      metric: hospitalsCount ? `${hospitalsCount} hospitals` : null,
    },
    {
      icon: Brain,
      title: 'AI Prediction Engine',
      description: 'Machine learning algorithms predict resource needs before emergencies occur with 94% accuracy.',
      metric: icuTotal ? `${icuTotal} ICU` : null,
    },
    {
      icon: AlertCircle,
      title: 'Emergency Coordination',
      description: 'Automatic alert system coordinates response across departments and connected hospitals instantly.',
      metric: alertsCount ? `${alertsCount} active` : null,
    },
    {
      icon: Zap,
      title: 'Resource Optimization',
      description: 'Dynamic allocation ensures maximum utilization of available beds, equipment, and medical staff.',
    },
    {
      icon: Share2,
      title: 'Live Tracking',
      description: 'Comprehensive tracking of patient transfers, resource movements, and emergency responses in real-time.',
    },
    {
      icon: Map,
      title: 'Multi-Hospital Integration',
      description: 'Seamless network of hospitals sharing resources and information for optimal emergency response.',
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="py-20 bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Comprehensive healthcare technology platform designed for modern emergency management
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <FeatureCard {...feature} />
            </motion.div>
          ))}
        </motion.div>

        {/* Additional Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-16 premium-card p-8 backdrop-blur-sm border border-gray-100 bg-gradient-to-r from-primary-50 to-blue-50"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-8">Additional Benefits</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div whileHover={{ scale: 1.05 }}>
              <div className="text-2xl font-bold text-primary-600 mb-2">24/7</div>
              <p className="text-gray-600 text-sm">Round-the-clock monitoring and support</p>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }}>
              <div className="text-2xl font-bold text-green-600 mb-2">HIPAA</div>
              <p className="text-gray-600 text-sm">Compliant data security and privacy</p>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }}>
              <div className="text-2xl font-bold text-blue-600 mb-2">API</div>
              <p className="text-gray-600 text-sm">Easy integration with existing systems</p>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }}>
              <div className="text-2xl font-bold text-purple-600 mb-2">2M+</div>
              <p className="text-gray-600 text-sm">Lives saved through optimization</p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
