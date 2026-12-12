import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Briefcase, Globe2, Mail, MapPin, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';

export function ContactPage() {
  const { submitMessage, navigate } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { name?: string; email?: string; message?: string } = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Invalid name — enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Invalid email address.';
    }
    if (!message.trim() || message.trim().length < 5) {
      errs.message = 'Invalid message — write at least a few words.';
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError('Invalid information detected. Please fix the fields highlighted in red.');
      return;
    }
    setFormError(null);

    submitMessage({
      type: 'inquiry',
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim() || 'Project & Course Inquiry',
      message: message.trim(),
    });
    setSent(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="py-12 md:py-16"
    >
      <div className="max-w-[1100px] mx-auto px-4 md:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Executive Contact Overview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                Contact
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-950 dark:text-white tracking-tight">
                Start a Conversation
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Reach out for web engineering collaborations, applied AI research consulting, visual
                design systems, or course &amp; enrollment support.
              </p>
            </div>

            <div className="glass-light rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-slate-950 dark:text-white">
                    Base Location
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Rajshahi, Bangladesh
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-slate-950 dark:text-white">
                    Availability
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Serving clients in Bangladesh &amp; Worldwide
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-slate-950 dark:text-white">
                    Direct Channel
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Inquiries route directly to Tamim&apos;s inbox
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Briefcase className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-slate-950 dark:text-white">
                      Portfolio
                    </div>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-0.5">
                      portfolio.tamimiq.shop
                    </div>
                  </div>
                </div>
                <a
                  href="https://portfolio.tamimiq.shop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                >
                  Visit Portfolio
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Frosted Glass Message Form */}
          <div className="lg:col-span-7 glass-light rounded-2xl p-6 md:p-8 space-y-5">
            {sent ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-blue-700 dark:bg-blue-600 text-white flex items-center justify-center mx-auto">
                  <Send className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Message Received
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Thank you for reaching out. MD. Tamim Iqbal will review your inquiry shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-950 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-500 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                    {formError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Full name"
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-white/90 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                        fieldErrors.name
                          ? 'border-rose-500 ring-1 ring-rose-500/30'
                          : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-white/90 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                        fieldErrors.email
                          ? 'border-rose-500 ring-1 ring-rose-500/30'
                          : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Web project, AI research, or course inquiry"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/90 dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-sm text-slate-950 dark:text-white focus:outline-none focus:border-blue-700 dark:focus:border-blue-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Message
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Share your project scope, timeline, or question..."
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-white/90 dark:bg-slate-950/70 border text-sm text-slate-950 dark:text-white focus:outline-none ${
                      fieldErrors.message
                        ? 'border-rose-500 ring-1 ring-rose-500/30'
                        : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-950 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send Message
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
