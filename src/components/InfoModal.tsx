import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';

export type ModalTopic = 'privacy' | 'terms' | 'support' | null;

interface InfoModalProps {
  topic: ModalTopic;
  secretariatWhatsapp: string;
  secretariatEmail: string;
  onClose: () => void;
}

const MODAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function InfoModal({
  topic,
  secretariatWhatsapp,
  secretariatEmail,
  onClose,
}: InfoModalProps) {
  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [topic, onClose]);

  const content = topic
    ? {
        privacy: {
          kicker: 'Secretariat Data Stewardship',
          title: 'PARLA Privacy Notice',
          paragraphs: [
            'Personal and ministry details collected through the PARLA International Delegate Registration Portal are processed exclusively by the Pan-African Religious Leaders Assembly Secretariat for delegate accreditation, protocol coordination, and official communications.',
            'Your email address and WhatsApp number are handled confidentially and are never sold, shared with external commercial parties, or published without explicit consent.',
            'Delegates may request corrections or withdrawal of registration records at any time by contacting the Secretariat Office.',
          ],
        },
        terms: {
          kicker: 'Delegate Accreditation Policy',
          title: 'PARLA Assembly Terms & Conditions',
          paragraphs: [
            'Submission of the Participant Registration Form initiates Secretariat verification and does not automatically guarantee admission, diplomatic protocol status, or speaking allocation at the Assembly.',
            'Approved delegates agree to uphold the interfaith, ecumenical, and respectful dialogue standards of the Pan-African Religious Leaders Assembly.',
            'Ministry credentials and leadership endorsements may be requested by the Secretariat prior to issuing final accreditation passes.',
          ],
        },
        support: {
          kicker: 'Delegate Assistance Desk',
          title: 'Contact PARLA Support',
          paragraphs: [
            'Our Secretariat Delegate Desk assists faith leaders, regional coordinators, and international delegations Monday through Saturday, 08:00–18:00 GMT.',
            `Official Secretariat WhatsApp: ${secretariatWhatsapp}`,
            `Secretariat Email: ${secretariatEmail}`,
          ],
        },
      }[topic]
    : null;

  const cleanWa = secretariatWhatsapp.replace(/[^\d]/g, '');

  return (
    <AnimatePresence>
      {topic && content && (
        <motion.div
          key="info-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight-slate/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="parla-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="info-modal-card"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: MODAL_EASE }}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-surface-container-lowest rounded-xl border border-outline-variant shadow-lg p-6 sm:p-8 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant">
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-secondary">
                  {content.kicker}
                </p>
                <h2
                  id="parla-modal-title"
                  className="font-headline text-headline-md text-on-surface mt-1"
                >
                  {content.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-10 h-10 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {content.paragraphs.map((p, idx) => (
                <p key={idx} className="font-body text-body-md text-on-surface-variant text-pretty">
                  {p}
                </p>
              ))}
            </div>

            <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-end gap-3">
              {topic === 'support' && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change min-h-[44px]"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    chat
                  </span>
                  <span className="font-label text-label-lg">Open WhatsApp</span>
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center px-6 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low transition-colors duration-state-change min-h-[44px] font-label text-label-lg"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
