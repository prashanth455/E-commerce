import { Link } from 'react-router-dom';
import { Database, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 bg-navy-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-orange text-white font-black">N</div>
              <div>
                <p className="text-lg font-extrabold text-white">Nexa<span className="text-brand-orange">Mart</span></p>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">DBMS E-Commerce</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              A full-stack E-Commerce Platform built to demonstrate real-world relational Database Management System concepts using Oracle SQL, REST APIs, React &amp; Tailwind CSS.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-navy-800 px-3 py-1.5 text-xs text-slate-200">
              <Database className="h-3.5 w-3.5 text-brand-orange" />
              3NF Oracle SQL · 16 Tables · Triggers
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-brand-orange transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-brand-orange transition">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:text-brand-orange transition">Privacy Policy</Link></li>
              <li><Link to="/support" className="hover:text-brand-orange transition">Customer Support</Link></li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Shopping &amp; Portals</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/products" className="hover:text-brand-orange transition">Browse All Products</Link></li>
              <li><Link to="/cart" className="hover:text-brand-orange transition">Shopping Cart</Link></li>
              <li><Link to="/track" className="hover:text-brand-orange transition">Track Shipment</Link></li>
              <li><Link to="/seller" className="hover:text-brand-orange transition">Seller Portal</Link></li>
              <li><Link to="/admin" className="hover:text-brand-orange transition">Admin &amp; DBMS Dashboard</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Contact Support</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                <span>Department of Computer Applications (MCA), Academic Campus</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-orange" />
                <span>+91 800-555-0199</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-orange" />
                <span>support@nexamart-dbms.edu</span>
              </li>
            </ul>
            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
              <ShieldCheck className="h-4 w-4" /> Simulated Academic Payment Gateway
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} E-Commerce Platform – Database Management System (NexaMart). Academic Demonstration Project.</p>
          <p>React · Tailwind CSS · Express.js · Oracle SQL · Chart.js</p>
        </div>
      </div>
    </footer>
  );
}
