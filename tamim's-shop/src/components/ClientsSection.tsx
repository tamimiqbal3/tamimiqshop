import React from 'react';
import { useStore } from '../context/StoreContext';
import { ClientLogoMark } from './BrandLogos';

export function ClientsSection() {
  const { clients } = useStore();

  if (clients.length === 0) return null;

  return (
    <section
      id="clients-section"
      className="py-12 md:py-14 border-t border-slate-200/70 dark:border-white/10 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 mb-6">
        <h2 className="font-display text-lg md:text-xl font-bold text-slate-950 dark:text-white tracking-tight">
          Trusted Academic &amp; Digital Clients
        </h2>
      </div>

      {/* Backgroundless Split Floating Client Logo Stream */}
      <div className="w-full overflow-hidden py-3">
        <div className="animate-marquee flex items-center gap-12 sm:gap-16">
          {[...clients, ...clients, ...clients].map((client, idx) => (
            <ClientLogoMark
              key={`${client.id}-${idx}`}
              name={client.name}
              organization={client.organization}
              logoUrl={client.logoUrl}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
