import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

interface InfoViewsProps {
  mode: 'policy' | 'contact';
  onOpenSubmit: () => void;
}

export function InfoViews({ mode, onOpenSubmit }: InfoViewsProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || topic.trim().length < 10) {
      setFormError('Please provide your name, a valid work email, and pitch details (at least 10 characters).');
      return;
    }
    setFormError(null);
    setSent(true);
  };

  if (mode === 'policy') {
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3 border-b border-stone-200 dark:border-stone-800 pb-6">
          <p className="text-xs font-mono uppercase tracking-widest text-[#4B5918] dark:text-[#D4DC7A]">
            Contributor Standards
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#141414] dark:text-[#F3F3EF]">
            Editorial Guidelines &amp; Technical Verification
          </h1>
          <p className="text-base text-stone-600 dark:text-stone-400">
            Vallo Review publishes domain-verified guest contributions from practicing engineers, facility operators, and industry analysts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <h2 className="font-serif text-lg font-bold text-[#141414] dark:text-[#F3F3EF]">
              01. Primary Source Evidence
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Every submission must cite measurable bench data, field instrumentation intervals, or audited commercial throughput rather than promotional claims.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-lg font-bold text-[#141414] dark:text-[#F3F3EF]">
              02. Photo &amp; EXIF Integrity
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Submitted plates require accurate figure captions and optical/instrumentation metadata so readers understand scale, lighting, and test rig context.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-lg font-bold text-[#141414] dark:text-[#F3F3EF]">
              03. SI &amp; Imperial Parity
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              All technical specification tables include test conditions and baseline deltas so enthusiasts can benchmark new architectures accurately.
            </p>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="button"
            onClick={onOpenSubmit}
            className="px-5 py-2.5 rounded-md bg-[#DDE48E] text-[#141414] text-sm font-semibold hover:bg-[#D1D975] cursor-pointer"
          >
            Submit a Guest Post Now
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-3 border-b border-stone-200 dark:border-stone-800 pb-6">
        <p className="text-xs font-mono uppercase tracking-widest text-[#4B5918] dark:text-[#D4DC7A]">
          Editorial Desk
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#141414] dark:text-[#F3F3EF]">
          Contact &amp; Industry Pitch Desk
        </h1>
        <p className="text-base text-stone-600 dark:text-stone-400">
          Have a facility case study, teardown gallery, or technical whitepaper to feature? Reach our managing editors directly.
        </p>
      </div>

      {sent ? (
        <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-[#171815] flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#4B5918] dark:text-[#D4DC7A] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h2 className="font-serif text-lg font-semibold text-[#141414] dark:text-[#F3F3EF]">
              Editorial inquiry received
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Thank you, {name}. Our technical desk reviews industry pitches within two business days.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setName('');
                setEmail('');
                setTopic('');
              }}
              className="text-xs font-semibold underline underline-offset-4 cursor-pointer"
            >
              Send another message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{formError}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C]"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Work Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C]"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="contact-topic"
              className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
            >
              Proposed Article or Partnership Scope
            </label>
            <textarea
              id="contact-topic"
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-[#141414] text-white dark:bg-[#D4DC7A] dark:text-[#111210] text-sm font-semibold cursor-pointer"
          >
            Send Editorial Inquiry
          </button>
        </form>
      )}
    </section>
  );
}
