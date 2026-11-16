import {
  UserPlus,
  Wallet,
  CalendarCheck,
  FileText,
  Clock,
  ClipboardList,
  GraduationCap,
} from 'lucide-react';
import { quickActions } from './dummy';
import { Link } from 'react-router-dom';

const iconMap = {
  'user-plus': UserPlus,
  wallet: Wallet,
  'calendar-check': CalendarCheck,
  'file-text': FileText,
  clock: Clock,
  'clipboard-list': ClipboardList,
  'graduation-cap': GraduationCap,
};

const QuickActions = ({ onAction }) => {
  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm h-full flex flex-col">
      <h3 className="mb-3 text-sm font-bold text-slate-800">Quick Actions</h3>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {quickActions.map((item) => {
          const Icon = iconMap[item.icon] || FileText;

          return (
            <Link
              to={item?.path}
              key={item.id}
              type="button"
              onClick={() => onAction?.(item.action)}
              className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-3 text-center transition hover:border-slate-200 hover:bg-slate-50 active:scale-[0.98]"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-md ${item.bgColor} ${item.color}`}
              >
                <Icon size={20} />
              </span>

              <span className="text-[10px] font-medium leading-tight text-slate-600">
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default QuickActions;
