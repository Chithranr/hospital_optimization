import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQItem = ({ question, answer, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="premium-card border border-gray-100 backdrop-blur-sm"
    >
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 flex items-center justify-between text-left hover:bg-gray-50 smooth-transition"
      >
        <span className="font-semibold text-gray-900 text-lg">{question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-6 h-6 text-primary-600" />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-100"
          >
            <p className="p-6 text-gray-600 leading-relaxed">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function FAQSection() {
  const faqs = [
    {
      question: 'How does MediSync allocate resources in real-time?',
      answer:
        'MediSync uses advanced AI algorithms that analyze current hospital capacity, patient needs, and staff availability to make optimal allocation decisions in milliseconds. The system continuously monitors resources and updates recommendations based on changing circumstances.',
    },
    {
      question: 'Is MediSync compatible with existing hospital systems?',
      answer:
        'Yes, MediSync is designed to seamlessly integrate with most existing hospital management systems through our comprehensive API. Our team provides full support during the integration process to ensure minimal disruption.',
    },
    {
      question: 'How accurate is the AI prediction engine?',
      answer:
        'Our AI prediction engine has demonstrated 94% accuracy in forecasting resource demands. It learns from historical data and patterns to continuously improve predictions over time.',
    },
    {
      question: 'What security measures are in place?',
      answer:
        'MediSync is fully HIPAA compliant and uses enterprise-grade encryption for all data transmission and storage. We conduct regular security audits and maintain 24/7 monitoring for any potential threats.',
    },
    {
      question: 'How long does implementation take?',
      answer:
        'Implementation typically takes 2-4 weeks depending on hospital size and existing infrastructure. We provide a dedicated implementation team to ensure smooth deployment.',
    },
    {
      question: 'What kind of support do you provide?',
      answer:
        'We offer 24/7 technical support, monthly training sessions, and dedicated account management for all clients. Our support team is always available to address any questions or issues.',
    },
    {
      question: 'Can MediSync work with multiple hospitals?',
      answer:
        'Yes, MediSync is designed for multi-hospital networks. It enables resource sharing and coordination across connected hospitals to optimize emergency response.',
    },
    {
      question: 'What is the cost structure?',
      answer:
        'We offer flexible pricing based on hospital size, number of departments, and usage volume. Contact our sales team for a customized quote.',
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-gray-600">
            Get answers to common questions about MediSync
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              index={index}
            />
          ))}
        </motion.div>

        {/* Still Have Questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-16 text-center premium-card p-8 backdrop-blur-sm border border-gray-100 bg-gradient-to-r from-primary-50 to-blue-50"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Still have questions?</h3>
          <p className="text-gray-600 mb-6">
            Can't find the answer you're looking for? Please contact our support team.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 bg-gradient-primary text-white rounded-lg font-semibold hover:shadow-lg smooth-transition"
          >
            Contact Support
          </motion.button>
        </motion.div>
      </div>
    </motion.section>
  );
}
