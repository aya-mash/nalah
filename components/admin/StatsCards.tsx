'use client';

import { motion } from 'framer-motion';
import { Users, CheckCircle, Clock, XCircle, ClipboardList, ThumbsUp, AlertTriangle } from 'lucide-react';

interface StatsCardsProps {
  total: number;
  active: number;
  pending: number;
  inactive: number;
  reviewPending: number;
  reviewApproved: number;
  needsReview: number;
}

export default function StatsCards({
  total,
  active,
  pending,
  inactive,
  reviewPending,
  reviewApproved,
  needsReview,
}: StatsCardsProps) {
  const stats = [
    { label: 'Total Promoters', value: total, color: 'bg-blue-100 text-blue-800', icon: Users },
    { label: 'Active', value: active, color: 'bg-green-100 text-green-800', icon: CheckCircle },
    { label: 'Pending Activation', value: pending, color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    { label: 'Inactive', value: inactive, color: 'bg-gray-100 text-gray-800', icon: XCircle },
    { label: 'Pending Review', value: reviewPending, color: 'bg-yellow-100 text-yellow-800', icon: ClipboardList },
    { label: 'Approved', value: reviewApproved, color: 'bg-green-100 text-green-800', icon: ThumbsUp },
    { label: 'Needs Review', value: needsReview, color: 'bg-orange-100 text-orange-800', icon: AlertTriangle },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className="bg-white rounded-lg border border-gray-200 shadow-sm p-3 sm:p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-2">
            <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${stat.color}`}>
              {stat.value}
            </span>
          </div>
          <div className="text-xs sm:text-sm font-medium text-gray-700 break-words">{stat.label}</div>
        </motion.div>
      ))}
    </div>
  );
}
