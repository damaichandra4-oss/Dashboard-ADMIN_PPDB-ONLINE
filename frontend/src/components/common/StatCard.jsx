import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'up',
  colorScheme = 'blue',
  className = '',
  onClick
}) {
  const colorMaps = {
    blue:    { iconColor: 'text-[#005EA1]', badgeColor: 'text-[#005EA1]' },
    emerald: { iconColor: 'text-[#006D40]', badgeColor: 'text-[#006D40]' },
    amber:   { iconColor: 'text-[#BF5503]', badgeColor: 'text-[#BF5503]' },
    rose:    { iconColor: 'text-[#BA1A1A]', badgeColor: 'text-[#BA1A1A]' },
    indigo:  { iconColor: 'text-[#005EA1]', badgeColor: 'text-[#005EA1]' }
  };

  const scheme = colorMaps[colorScheme] || colorMaps.blue;

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      onClick={onClick}
      className={`nm-card rounded-2xl p-5 transition-all ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        {Icon && (
          <div className={`w-9 h-9 rounded-xl nm-inset flex items-center justify-center shrink-0 ${scheme.iconColor}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full nm-inset ${
              trendType === 'up' ? 'text-[#006D40]' : 'text-[#BF5503]'
            }`}
          >
            {trendType === 'up' ? '↑' : '•'} {trend}
          </span>
        )}
      </div>

      <div>
        <p className="text-[11px] font-semibold text-[#717782] uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-[#171C21] mt-1 tracking-tight">{value}</h3>
      </div>

      {subtitle && (
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#414751]">
          <span className="truncate">{subtitle}</span>
        </div>
      )}
    </motion.div>
  );
}
