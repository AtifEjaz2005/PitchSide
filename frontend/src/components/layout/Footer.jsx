import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="border-t border-slate-800/80 bg-slate-950/90 mt-auto">
    <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
      <div className="flex items-center gap-2 text-slate-300 font-semibold">
        <span className="text-sm font-extrabold text-white">
          Pitch<span className="text-emerald-400">Side</span>
        </span>
        <span>— Grassroots Football League Management</span>
      </div>
      <div className="flex flex-wrap gap-4">
        <Link to="/tournaments" className="hover:text-emerald-400 transition">Tournaments</Link>
        <Link to="/matches" className="hover:text-emerald-400 transition">Matches</Link>
        <Link to="/statistics" className="hover:text-emerald-400 transition">Statistics</Link>
        <Link to="/teams" className="hover:text-emerald-400 transition">Teams</Link>
        <Link to="/sponsors" className="hover:text-emerald-400 transition">Sponsors</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
