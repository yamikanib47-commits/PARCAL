import { motion } from 'motion/react';
import { ParticipantRecord, PortalSettings } from '../types/parla';
import { BrandCrest } from './BrandAssets';

interface RegistrationConfirmationProps {
  record: ParticipantRecord;
  settings: PortalSettings;
  onRegisterAnother: () => void;
  onViewInSecretariat: () => void;
}

const CONFIRM_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function RegistrationConfirmation({
  record,
  settings,
  onRegisterAnother,
  onViewInSecretariat,
}: RegistrationConfirmationProps) {
  const cleanWa = settings.secretariatWhatsapp.replace(/[^\d]/g, '');
  const prefilledMessage = encodeURIComponent(
    `Greetings PARLA Secretariat. I have submitted my registration (${record.ref}) as ${record.name} from ${record.ministry}.`
  );

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-3 py-4 sm:p-8">
      <div className="w-full max-w-2xl bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4 sm:p-12 flex flex-col gap-6 sm:gap-8">
        {/* Header with Brand & Completed 3-Stage Stepper */}
        <header className="flex flex-col gap-4 sm:gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BrandCrest size="lg" />
              <div>
                <p className="font-headline text-headline-sm text-on-surface leading-none">
                  PARLA International
                </p>
                <p className="font-label text-label-sm text-secondary mt-1">
                  Participant Registration
                </p>
              </div>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              Submitted
            </span>
          </div>

          {/* Completed Progress Indicator */}
          <nav
            aria-label="Registration progress"
            className="py-3 border-y border-outline-variant"
          >
            <ol className="grid grid-cols-3 items-start gap-2 sm:gap-3 relative">
              <motion.div
                className="absolute top-4 left-[16.66%] right-[16.66%] h-1 bg-primary z-0 origin-left rounded-full"
                initial={{ scaleX: 0.6 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.35, ease: CONFIRM_EASE }}
                aria-hidden="true"
              />
              {['Personal Information', 'Ministry Information', 'Review & Submit'].map(
                (label, idx) => (
                  <li
                    key={label}
                    className="flex flex-col items-center text-center gap-2 relative z-10"
                  >
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.22, delay: idx * 0.06, ease: CONFIRM_EASE }}
                      className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        check
                      </span>
                    </motion.div>
                    <span className="font-label text-label-sm sm:text-label-md text-primary leading-tight">
                      {label}
                    </span>
                  </li>
                )
              )}
            </ol>
          </nav>
        </header>

        {/* Confirmation Message */}
        <section className="flex flex-col gap-4">
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.28, delay: 0.08, ease: CONFIRM_EASE }}
            className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
              check_circle
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.12, ease: CONFIRM_EASE }}
            className="flex flex-col gap-2"
          >
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Registration Details Received
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
              Thank you, {record.name}. Your registration has been received for Secretariat review.
            </p>
          </motion.div>

          {/* Unique Reference Box */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.18, ease: CONFIRM_EASE }}
            className="rounded-md bg-surface-container-low border border-outline-variant p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="font-label text-label-sm text-on-surface-variant">
                Unique Registration Reference
              </p>
              <p className="font-mono text-headline-sm text-primary tabular-nums mt-1">
                {record.ref}
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm w-fit">
              Pending Secretariat Review
            </span>
          </motion.div>

          {/* Important Notice */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.24, ease: CONFIRM_EASE }}
            className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex items-start gap-3"
          >
            <span
              className="material-symbols-outlined text-[20px] text-secondary shrink-0 mt-0.5"
              aria-hidden="true"
            >
              info
            </span>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Submission does not guarantee event admission. The Secretariat will follow up via
              email or WhatsApp.
            </p>
          </motion.div>
        </section>

        {/* Action Buttons */}
        <footer className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 pt-4 border-t border-outline-variant">
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <motion.a
              whileTap={{ scale: 0.985 }}
              href={`https://wa.me/${cleanWa}?text=${prefilledMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change min-h-[44px]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chat
              </span>
              <span className="font-label text-label-lg">Contact PARLA on WhatsApp</span>
            </motion.a>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onRegisterAnother}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low transition-colors duration-state-change min-h-[44px]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg">Return to PARLA Website</span>
            </motion.button>
          </div>

          <button
            type="button"
            onClick={onViewInSecretariat}
            className="inline-flex items-center justify-center sm:justify-start gap-1 font-label text-label-md text-primary hover:underline min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>View in Secretariat Portal</span>
          </button>
        </footer>
      </div>
    </main>
  );
}
