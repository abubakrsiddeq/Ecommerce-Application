'use client';

// Feature: modern-ui-ux
// Requirements: 4.3, 4.4

import useCounterAnimation from '@/hooks/useCounterAnimation';

interface StatItem {
  label: string;
  target: number;
  suffix: string;
}

const STATS: StatItem[] = [
  { label: 'Products',         target: 10000, suffix: '+' },
  { label: 'Happy Customers',  target: 50000, suffix: '+' },
  { label: 'Brands',           target: 500,   suffix: '+' },
];

function AnimatedStat({ stat }: { stat: StatItem }) {
  const [count, ref] = useCounterAnimation(stat.target, 1500);

  return (
    <div ref={ref as React.RefObject<HTMLDivElement>}>
      <p className="text-2xl font-bold text-indigo-600">
        {count.toLocaleString()}{stat.suffix}
      </p>
      <p className="text-sm text-gray-500">{stat.label}</p>
    </div>
  );
}

export default function StatsBar() {
  return (
    <section className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {STATS.map((stat) => (
            <AnimatedStat key={stat.label} stat={stat} />
          ))}
          {/* "Fast Delivery" is non-numeric — display statically */}
          <div>
            <p className="text-2xl font-bold text-indigo-600">2–3 Days</p>
            <p className="text-sm text-gray-500">Fast Delivery</p>
          </div>
        </div>
      </div>
    </section>
  );
}
