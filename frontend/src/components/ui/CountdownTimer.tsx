import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  targetDate: Date;
  onExpire?: () => void;
}

export function CountdownTimer({ targetDate, onExpire }: CountdownTimerProps) {
  const [time, setTime] = useState(() => diff(targetDate));

  useEffect(() => {
    const i = setInterval(() => {
      const t = diff(targetDate);
      setTime(t);
      if (t.total <= 0) {
        clearInterval(i);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(i);
  }, [targetDate, onExpire]);

  return (
    <div className="flex gap-2">
      {[
        { label: 'Días', v: time.days },
        { label: 'Hrs', v: time.hours },
        { label: 'Min', v: time.minutes },
        { label: 'Seg', v: time.seconds },
      ].map((p) => (
        <div key={p.label} className="flex flex-col items-center rounded-xl bg-white/10 backdrop-blur px-3 py-2 min-w-[60px]">
          <span className="text-2xl font-bold tabular-nums">{String(p.v).padStart(2, '0')}</span>
          <span className="text-[10px] uppercase opacity-80">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

function diff(target: Date) {
  const total = Math.max(0, target.getTime() - Date.now());
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / (1000 * 60)) % 60);
  const seconds = Math.floor((total / 1000) % 60);
  return { total, days, hours, minutes, seconds };
}
