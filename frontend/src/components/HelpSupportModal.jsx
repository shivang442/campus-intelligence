import React, { useState } from 'react';
import Modal from './Modal';
import { PhoneCall, ShieldAlert, LifeBuoy, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function HelpSupportModal({ isOpen, onClose }) {
  const [openFaq, setOpenFaq] = useState(null);

  const contacts = [
    { name: 'Campus Security Control Room', phone: '+91 1800-CAMPUS-SEC', role: '24/7 Gate & Safety Hotline', color: 'rose' },
    { name: 'Medical Emergency & Ambulance', phone: '+91 1800-CAMPUS-MED', role: 'Campus Health Centre', color: 'emerald' },
    { name: 'IT Infrastructure Helpdesk', phone: '+91 1800-IT-HELP', role: 'WiFi & Server Support', color: 'blue' },
    { name: 'Hostel Chief Warden Office', phone: '+91 1800-HOSTEL-HW', role: 'Accommodation & Facilities', color: 'purple' },
  ];

  const faqs = [
    { q: 'How does automatic department assignment work?', a: 'Our smart rule engine analyzes your problem title, description keywords, and selected category to route the ticket directly to responsible staff (e.g. IT, Electrical, Maintenance).' },
    { q: 'What happens when SLA is breached?', a: 'If a complaint passes its SLA target deadline, background monitor alerts campus administration and department heads for priority intervention.' },
    { q: 'Can I reopen a complaint?', a: 'Yes! Students can reopen resolved complaints once if the problem reoccurs or was incompletely fixed.' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Campus Support & Emergency Contacts">
      <div className="space-y-5 text-xs">
        {/* Emergency Contacts Section */}
        <div>
          <h4 className="font-bold text-slate-200 flex items-center gap-1.5 mb-2">
            <PhoneCall className="w-4 h-4 text-rose-400" /> 24/7 Campus Emergency Hotlines
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {contacts.map((c) => (
              <div key={c.name} className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <p className="font-bold text-slate-100">{c.name}</p>
                <p className="text-[10px] text-slate-400">{c.role}</p>
                <a href={`tel:${c.phone}`} className="text-blue-400 font-mono font-bold text-xs mt-1 block hover:underline">
                  {c.phone}
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Quick FAQ Accordion */}
        <div>
          <h4 className="font-bold text-slate-200 flex items-center gap-1.5 mb-2">
            <HelpCircle className="w-4 h-4 text-blue-400" /> Frequently Asked Questions
          </h4>
          <div className="space-y-1.5">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-3 text-left font-semibold text-slate-200 flex items-center justify-between hover:bg-slate-900/60"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-blue-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </button>
                {openFaq === idx && (
                  <p className="px-3 pb-3 text-[11px] text-slate-400 border-t border-slate-800/60 pt-2 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
