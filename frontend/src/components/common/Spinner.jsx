const Spinner = ({ label = 'Loading...' }) => (
  <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-slate-400">
    <div className="h-9 w-9 rounded-full border-2 border-emerald-500/30 border-t-emerald-400 animate-spin" />
    <p className="text-sm">{label}</p>
  </div>
);

export default Spinner;
