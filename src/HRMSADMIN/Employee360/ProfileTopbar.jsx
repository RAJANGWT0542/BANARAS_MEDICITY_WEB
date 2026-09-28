const ProfileTopbar = ({ admin = {} }) => {
  return (
    <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 py-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-xl">
          🏥
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            City Care Multispeciality Hospital
          </h2>

          <p className="text-xs text-slate-500">
            Care Today&nbsp; | &nbsp;People&nbsp; | &nbsp;Better Healthcare
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 md:w-64 md:flex-none">
          <span className="text-slate-400">⌕</span>
          <input
            type="search"
            placeholder="Search Employee, Module, Report..."
            className="w-full min-w-0 bg-transparent text-xs outline-none"
            aria-label="Search"
          />
        </div>

        <button
          type="button"
          className="relative rounded-md p-2 text-lg text-slate-600 hover:bg-slate-100"
          aria-label="Notifications"
        >
          ♧
          <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            5
          </span>
        </button>

        <button
          type="button"
          className="rounded-md p-2 text-lg text-slate-600 hover:bg-slate-100"
          aria-label="Messages"
        >
          ✉
        </button>

        <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-lg">
            👤
          </div>

          <div>
            <p className="text-xs font-bold text-slate-800">
              {admin.name || "Admin"}
            </p>
            <p className="text-[10px] text-slate-500">
              {admin.designation || "HR Manager"}
            </p>
          </div>

          <span className="ml-2 text-slate-500">⌄</span>
        </div>
      </div>
    </header>
  );
};

export default ProfileTopbar;
