import { Database, ShieldCheck, Mail, Phone, HelpCircle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
      <div className="rounded-3xl bg-navy-900 p-8 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-orange">About NexaMart</p>
        <h1 className="mt-2 text-3xl font-extrabold">E-Commerce Platform – Database Management System</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          NexaMart is an original academic e-commerce platform designed to showcase production-grade relational database architecture using Oracle SQL, REST APIs, JWT authentication, React.js, Tailwind CSS, and Chart.js.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          '16 normalized 3NF Oracle SQL tables with PK, FK, UNIQUE, CHECK & NOT NULL constraints',
          '16 B-Tree & function-based indexes optimizing search, sort, and join queries',
          '6 Views, 2 PL/SQL Functions, 3 Stored Procedures & 6 Triggers (incl. Compound Trigger)',
          'Explicit ACID Transactions with SAVEPOINT, COMMIT, and ROLLBACK during checkout & cancellation',
        ].map((item) => (
          <div key={item} className="card flex items-start gap-3 p-5 text-sm">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
            <span className="text-slate-700">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success('Thank you! Your message has been recorded for demonstration.');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-7">
          <h1 className="text-2xl font-extrabold text-navy-900">Contact Us</h1>
          <p className="mt-2 text-sm text-slate-600">Have questions about our platform, demo accounts, or database architecture? Reach out anytime.</p>
          <div className="mt-6 space-y-3 text-sm text-slate-700">
            <p className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-brand-orange" /> support@nexamart-dbms.edu</p>
            <p className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-brand-orange" /> +91 800-555-0199</p>
            <p className="flex items-center gap-2.5"><Database className="h-4 w-4 text-brand-orange" /> MCA RDBMS Micro Project Lab</p>
          </div>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-7">
          <h2 className="text-lg font-bold text-navy-900">Send a Message</h2>
          <input required placeholder="Your Name" className="input-field" />
          <input type="email" required placeholder="Your Email" className="input-field" />
          <textarea rows={4} required placeholder="How can we help?" className="input-field" />
          <button type="submit" className="btn-primary w-full">{sent ? 'Message Sent ✓' : 'Send Message'}</button>
        </form>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="card space-y-4 p-8">
        <div className="flex items-center gap-2.5 text-navy-900">
          <ShieldCheck className="h-6 w-6 text-brand-orange" />
          <h1 className="text-2xl font-extrabold">Privacy Policy</h1>
        </div>
        <p className="text-sm leading-relaxed text-slate-600">
          This website is an academic DBMS demonstration project. Passwords are stored securely using salted bcrypt hashes (`bcryptjs`, cost 10). No real financial transactions or personal payment credentials are collected or transmitted.
        </p>
        <p className="text-sm leading-relaxed text-slate-600">
          Authentication tokens (JWT) are stored in browser localStorage strictly to maintain logged-in sessions for Customer, Seller, and Admin demo roles.
        </p>
      </div>
    </div>
  );
}

export function SupportPage() {
  const faqs = [
    { q: 'How are product ratings calculated?', a: 'Whenever a customer submits, edits, or deletes a review, Oracle compound trigger trg_review_rating_sync recalculates AVG(rating) and review_count on the PRODUCT table automatically.' },
    { q: 'Are real payments processed?', a: 'No. All payment methods (UPI, Credit Card, Debit Card, COD) run through a simulated academic payment gateway that writes transaction records into the PAYMENT table.' },
    { q: 'What happens when I cancel an order?', a: 'Stored procedure sp_cancel_order runs inside a SAVEPOINT transaction to restore PRODUCT.stock_quantity, mark the order and shipment as Cancelled, and auto-create an approved REFUND if already paid.' },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-5">
      <div className="flex items-center gap-2.5">
        <HelpCircle className="h-6 w-6 text-brand-orange" />
        <h1 className="text-2xl font-extrabold text-navy-900">Customer Support &amp; FAQs</h1>
      </div>
      {faqs.map((f) => (
        <div key={f.q} className="card p-6">
          <h2 className="text-base font-bold text-navy-900">{f.q}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.a}</p>
        </div>
      ))}
    </div>
  );
}
