import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bed, Users, Clock } from 'lucide-react';

const HospitalCard = ({ name, image, beds, doctors, status, onRequest }) => (
  <motion.div
    whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)' }}
    className="premium-card overflow-hidden backdrop-blur-sm border border-gray-100 group"
  >
    <div className="relative h-48 bg-gradient-to-br from-primary-100 to-blue-100 overflow-hidden">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 opacity-20 text-6xl flex items-center justify-center"
      >
        🏥
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center"
      >
        <button className="px-6 py-2 bg-white text-primary-600 rounded-lg font-semibold hover:bg-primary-50">
          View Details
        </button>
      </motion.div>
    </div>

    <div className="p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">{name}</h3>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-3">
          <Bed className="w-5 h-5 text-primary-600" />
          <div>
            <p className="text-sm text-gray-600">ICU Beds</p>
            <p className="font-semibold text-gray-900">{beds} Available</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-green-600" />
          <div>
            <p className="text-sm text-gray-600">Doctors Available</p>
            <p className="font-semibold text-gray-900">{doctors} Specialists</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-blue-600" />
          <div>
            <p className="text-sm text-gray-600">Emergency Status</p>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className={`font-semibold ${
                status === 'active' ? 'text-green-600' : 'text-orange-600'
              }`}
            >
              {status === 'active' ? '✓ Operational' : '⚠ Limited'}
            </motion.div>
          </div>
        </div>
      </div>

      <button
        className="w-full py-2 border-2 border-primary-600 text-primary-600 rounded-lg font-semibold hover:bg-primary-50 smooth-transition"
        onClick={onRequest}
        type="button"
      >
        Request Resources
      </button>
    </div>
  </motion.div>
);

export default function HospitalNetworkSection() {
  const [hospitals, setHospitals] = useState([]);
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let aborted = false;
    let retryInterval = null;

    const fetchHospitals = async () => {
      try {
        const response = await fetch('/api/hospitals');
        const result = await response.json();
        const hospitalsList = Array.isArray(result) ? result : result.data || [];

        if (Array.isArray(hospitalsList)) {
          setHospitals(
            hospitalsList.map((hospital) => {
              const rawStatus = (hospital.status || hospital.emergency_status || 'Unknown').toString().toLowerCase();
              const mappedStatus = rawStatus.includes('available')
                ? 'active'
                : rawStatus.includes('full')
                ? 'limited'
                : rawStatus;

              return {
                name: hospital.hospital_name || hospital.name,
                beds: hospital.icu_beds ?? hospital.available_icu_beds ?? hospital.available_icu_beds ?? 0,
                doctors: hospital.doctors_available ?? 0,
                status: mappedStatus,
              };
            })
          );
          // successful fetch: clear any previous error and stop retrying
          setFetchError('');
          if (retryInterval) {
            clearInterval(retryInterval);
            retryInterval = null;
          }
        } else {
          setFetchError(result.message || 'Unable to load hospital data');
        }
      } catch (error) {
        // set an informative message and start a retry loop
        setFetchError('Cannot reach backend. Make sure Flask is running and the API is available. Retrying...');
        if (!retryInterval) {
          retryInterval = setInterval(() => {
            if (!aborted) fetchHospitals();
          }, 5000);
        }
      } finally {
        setLoadingHospitals(false);
      }
    };

    // initial attempt
    fetchHospitals();
    return () => {
      aborted = true;
      if (retryInterval) clearInterval(retryInterval);
    };
  }, []);

  const displayedHospitals = hospitals.length
    ? hospitals
    : [
        {
          name: 'Apollo Hospital',
          beds: 5,
          doctors: 12,
          status: 'active',
        },
        {
          name: 'Fortis Hospital',
          beds: 0,
          doctors: 8,
          status: 'limited',
        },
      ];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="py-20 bg-gradient-to-b from-white via-primary-50 to-white"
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
            Connected Hospital Network
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            View real-time resource availability across our partner hospital network
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {displayedHospitals.map((hospital, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <HospitalCard
                {...hospital}
                onRequest={() => navigate('/emergency-allocation', { state: { selectedHospital: hospital } })}
              />
            </motion.div>
          ))}
        </motion.div>

        {fetchError && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-700 font-semibold">
            {fetchError}
          </div>
        )}

        {!loadingHospitals && !fetchError && hospitals.length === 0 && (
          <div className="mt-8 text-center text-gray-700 font-medium">
            Showing sample hospital data until backend data is available.
          </div>
        )}

        {/* Network Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-16 premium-card p-8 backdrop-blur-sm border border-gray-100 bg-gradient-to-r from-primary-50 to-blue-50"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-bold text-primary-600 mb-2">500+</div>
              <p className="text-gray-600 font-medium">Connected Hospitals</p>
            </div>

            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">45K+</div>
              <p className="text-gray-600 font-medium">Total ICU Beds</p>
            </div>

            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">8.5K+</div>
              <p className="text-gray-600 font-medium">Medical Specialists</p>
            </div>

            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">99.95%</div>
              <p className="text-gray-600 font-medium">Network Availability</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
