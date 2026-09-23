
import { useState } from "react";
import { CalendarDays, HeartPulse, ChevronDown } from "lucide-react";

const WelcomeSection = () => {
  const [selectedDate, setSelectedDate] = useState("2025-09-23");

  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <section className="w-full bg-slate-50 px-3 py-3 sm:px-5 lg:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        {/* Dashboard Heading */}
        <div className="min-w-0">
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-slate-800 sm:text-3xl">
            HR Dashboard
          </h2>

          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500 sm:text-sm">
            <span>Manage People</span>
            <span className="text-slate-300">|</span>
            <span>Streamline HR</span>
            <span className="text-slate-300">|</span>
            <span>Build Better Healthcare</span>
          </p>
        </div>

        {/* Date and Hospital Links */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
          {/* Date Selector */}
          <label className="flex h-10 w-full items-center gap-2 rounded-md border border-slate-200 bg-white px-3 shadow-sm transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 sm:w-auto sm:min-w-[190px]">
            <CalendarDays size={17} className="shrink-0 text-slate-600" />

            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              aria-label="Select dashboard date"
              className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-slate-700 outline-none"
            />

            <ChevronDown
              size={14}
              className="pointer-events-none shrink-0 text-slate-500"
            />
          </label>

          {/* Hospital Navigation */}
          <nav
            aria-label="Hospital dashboard sections"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-5"
          >
            <div className="hidden items-center gap-1 text-emerald-600 sm:flex">
              <HeartPulse size={26} strokeWidth={1.8} />
              <span className="h-7 w-px bg-emerald-200" />
            </div>

            <a
              href="#people"
              className="whitespace-nowrap text-sm font-semibold text-emerald-600 transition hover:text-emerald-800"
            >
              Our People
            </a>

            <a
              href="#strength"
              className="whitespace-nowrap text-sm font-semibold text-emerald-600 transition hover:text-emerald-800"
            >
              Our Strength
            </a>

            <a
              href="#care"
              className="whitespace-nowrap text-sm font-semibold text-emerald-600 transition hover:text-emerald-800"
            >
              Our Care
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
};

export default WelcomeSection;
