import React from 'react';

const StatsCard = ({ icon, label, value, change, changeLabel, color = 'primary' }) => {
  const colorMap = {
    primary: {
      iconBg: 'bg-primary-500/10',
      iconText: 'text-primary-400',
      changeBg: 'bg-primary-500/10',
    },
    emerald: {
      iconBg: 'bg-emerald-500/10',
      iconText: 'text-emerald-400',
      changeBg: 'bg-emerald-500/10',
    },
    amber: {
      iconBg: 'bg-amber-500/10',
      iconText: 'text-amber-400',
      changeBg: 'bg-amber-500/10',
    },
    red: {
      iconBg: 'bg-red-500/10',
      iconText: 'text-red-400',
      changeBg: 'bg-red-500/10',
    },
    cyan: {
      iconBg: 'bg-cyan-500/10',
      iconText: 'text-cyan-400',
      changeBg: 'bg-cyan-500/10',
    },
  };

  const colors = colorMap[color] || colorMap.primary;

  const isPositive = change !== undefined && change !== null && change > 0;
  const isNegative = change !== undefined && change !== null && change < 0;
  const isNeutral = change !== undefined && change !== null && change === 0;

  const renderChangeIndicator = () => {
    if (change === undefined || change === null) return null;

    let changeColor = 'text-dark-400';
    let bgColor = 'bg-dark-800';

    if (isPositive) {
      changeColor = 'text-emerald-400';
      bgColor = 'bg-emerald-500/10';
    } else if (isNegative) {
      changeColor = 'text-red-400';
      bgColor = 'bg-red-500/10';
    }

    return (
      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${changeColor} ${bgColor}`}>
        {isPositive && (
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        )}
        {isNegative && (
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        )}
        {isNeutral && (
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
          </svg>
        )}
        <span>
          {isPositive ? '+' : ''}
          {typeof change === 'number' ? change.toFixed(1) : change}
          {changeLabel ? ` ${changeLabel}` : '%'}
        </span>
      </div>
    );
  };

  return (
    <div className="card card-hover group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-dark-400 truncate">{label}</p>
          <p className="mt-2 text-3xl font-bold text-dark-100 tracking-tight">
            {value !== undefined && value !== null ? value : '--'}
          </p>
          {(change !== undefined && change !== null) && (
            <div className="mt-2 flex items-center gap-2">
              {renderChangeIndicator()}
            </div>
          )}
        </div>
        {icon && (
          <div className={`flex-shrink-0 p-3 rounded-xl ${colors.iconBg} ${colors.iconText} transition-transform duration-200 group-hover:scale-110`}>
            {typeof icon === 'string' ? (
              <span className="text-xl">{icon}</span>
            ) : (
              React.cloneElement(icon, { className: 'w-6 h-6' })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
