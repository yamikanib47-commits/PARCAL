import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { COUNTRY_OPTIONS } from '../data/parlaStore';
import { AccommodationTier, PortalSettings, RegistrationDraft } from '../types/parla';
import { BotanicalEmblem, BrandCrest } from './BrandAssets';
import { ModalTopic } from './InfoModal';

interface RegistrationFlowProps {
  settings: PortalSettings;
  onSubmitRegistration: (draft: RegistrationDraft) => void;
  onOpenModal: (topic: ModalTopic) => void;
  onOpenAdminPortal: () => void;
}

type FieldKey =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'whatsapp'
  | 'country'
  | 'ministry'
  | 'role'
  | 'needsAccommodation'
  | 'accommodationTier'
  | 'needsTransport'
  | 'ack';

const EMPTY_DRAFT: RegistrationDraft = {
  firstName: '',
  lastName: '',
  email: '',
  whatsapp: '',
  country: '',
  ministry: '',
  role: '',
  needsAccommodation: '',
  accommodationTier: '',
  needsTransport: '',
  additionalInfo: '',
  privacyAck: false,
  termsAck: false,
};

const STEP_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function RegistrationFlow({
  settings,
  onSubmitRegistration,
  onOpenModal,
  onOpenAdminPortal,
}: RegistrationFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [draft, setDraft] = useState<RegistrationDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const [sampleFilled, setSampleFilled] = useState(false);

  const clearFieldError = (field: FieldKey) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }));
    }
    if (showErrorBanner) {
      setShowErrorBanner(false);
    }
  };

  const validateStep1 = (): boolean => {
    const nextErrors: Partial<Record<FieldKey, boolean>> = {};
    if (!draft.firstName.trim()) nextErrors.firstName = true;
    if (!draft.lastName.trim()) nextErrors.lastName = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) nextErrors.email = true;
    if (draft.whatsapp.trim().length < 7) nextErrors.whatsapp = true;
    if (!draft.country) nextErrors.country = true;

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const nextErrors: Partial<Record<FieldKey, boolean>> = {};
    if (!draft.ministry.trim()) nextErrors.ministry = true;
    if (!draft.role.trim()) nextErrors.role = true;
    if (draft.needsAccommodation !== 'yes' && draft.needsAccommodation !== 'no') {
      nextErrors.needsAccommodation = true;
    }
    if (draft.needsAccommodation === 'yes' && !draft.accommodationTier) {
      nextErrors.accommodationTier = true;
    }
    if (draft.needsTransport !== 'yes' && draft.needsTransport !== 'no') {
      nextErrors.needsTransport = true;
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    if (!draft.privacyAck || !draft.termsAck) {
      setErrors((prev) => ({ ...prev, ack: true }));
      return false;
    }
    setErrors((prev) => ({ ...prev, ack: false }));
    return true;
  };

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setDirection(nextStep >= step ? 1 : -1);
    setShowErrorBanner(false);
    setStep(nextStep);
  };

  const handleContinue = () => {
    if (step === 1) {
      if (!validateStep1()) {
        setShowErrorBanner(true);
        return;
      }
      goToStep(2);
    } else if (step === 2) {
      if (!validateStep2()) {
        setShowErrorBanner(true);
        return;
      }
      goToStep(3);
    } else {
      if (!validateStep3()) {
        setShowErrorBanner(true);
        return;
      }
      setShowErrorBanner(false);
      onSubmitRegistration(draft);
    }
  };

  const handleBack = () => {
    if (step === 2) goToStep(1);
    if (step === 3) goToStep(2);
  };

  const handleFillSample = () => {
    setDraft({
      firstName: 'Samuel',
      lastName: 'Mensah',
      email: 'bishop.mensah@gracecovenant.org',
      whatsapp: '+233 24 812 4901',
      country: 'Ghana',
      ministry: 'Grace Covenant Assembly',
      role: 'Presiding Bishop',
      needsAccommodation: 'yes',
      accommodationTier: 'Hotel ($100–$200 USD)',
      needsTransport: 'yes',
      additionalInfo: 'Available for the morning ecumenical leadership roundtable.',
      privacyAck: false,
      termsAck: false,
    });
    setErrors({});
    setShowErrorBanner(false);
    setSampleFilled(true);
    setTimeout(() => setSampleFilled(false), 2000);
  };

  const stepMeta = {
    1: {
      mobileTitle: 'Step 1 of 3 · Personal Information',
      mobileRemaining: '2 steps left',
      mobileBarScale: 0.3333,
      desktopFillScale: 0,
      mobileHeading: 'Personal Information',
      mobileIntro: 'Enter your name, contact details, and country of residence.',
      continueLabel: 'Continue to Ministry Details',
      mobileContinueLabel: 'Continue',
    },
    2: {
      mobileTitle: 'Step 2 of 3 · Ministry Information',
      mobileRemaining: '1 step left',
      mobileBarScale: 0.6666,
      desktopFillScale: 0.5,
      mobileHeading: 'Ministry Information',
      mobileIntro: 'Tell us about the ministry or religious organisation you represent.',
      continueLabel: 'Review Registration',
      mobileContinueLabel: 'Continue',
    },
    3: {
      mobileTitle: 'Step 3 of 3 · Review & Submit',
      mobileRemaining: 'Final step',
      mobileBarScale: 1,
      desktopFillScale: 1,
      mobileHeading: 'Review & Submit',
      mobileIntro: 'Confirm your details before submitting to the Secretariat.',
      continueLabel: 'Submit Registration',
      mobileContinueLabel: 'Submit',
    },
  }[step];

  const inputClass = (hasError?: boolean) =>
    `w-full rounded border px-4 py-3 font-body text-body-lg text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change ${
      hasError
        ? 'border-error bg-error-container/30'
        : 'border-outline-variant bg-surface-container-lowest'
    }`;

  const iconInputClass = (hasError?: boolean) =>
    `w-full rounded border pl-12 pr-4 py-3 font-body text-body-lg text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change ${
      hasError
        ? 'border-error bg-error-container/30'
        : 'border-outline-variant bg-surface-container-lowest'
    }`;

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center px-3 py-4 sm:p-6 lg:p-8">
      {/* Subtle Top Portal Switcher (Desktop & Tablet) */}
      <div className="w-full max-w-5xl xl:max-w-6xl hidden sm:flex items-center justify-between gap-3 mb-3 px-1">
        <span className="font-label text-label-sm text-on-surface-variant truncate">
          {settings.assemblyTitle} · {settings.assemblyLocation}
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onOpenAdminPortal}
          className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            admin_panel_settings
          </span>
          <span>Secretariat Admin Portal</span>
        </motion.button>
      </div>

      {/* Compact Mobile Brand Header (<sm) */}
      <header className="w-full max-w-xl sm:hidden flex items-center justify-between gap-2 pt-1 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <BrandCrest size="sm" />
          <div className="min-w-0">
            <p className="font-headline text-headline-sm text-on-surface leading-none truncate">
              PARLA International
            </p>
            <p className="font-label text-label-sm text-secondary truncate">
              Participant Registration
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenModal('support')}
            aria-label="Contact PARLA Support"
            className="inline-flex items-center gap-1 font-label text-label-md text-primary min-h-[40px] px-1"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              support_agent
            </span>
            <span>Help</span>
          </button>
          <button
            type="button"
            onClick={onOpenAdminPortal}
            aria-label="Open Secretariat Portal"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              admin_panel_settings
            </span>
          </button>
        </div>
      </header>

      {/* Main Split Registration Container */}
      <div className="w-full max-w-xl sm:max-w-5xl xl:max-w-6xl bg-surface-container-lowest rounded-lg sm:rounded-xl border border-outline-variant shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Institutional Panel (Tablet & Desktop) */}
        <aside className="hidden sm:flex w-full lg:col-span-5 bg-surface-container-low p-6 lg:p-8 flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-outline-variant">
          <div className="flex flex-col gap-4">
            {/* PARLA Brand Mark */}
            <div className="flex items-center gap-3">
              <BrandCrest size="lg" />
              <div>
                <p className="font-headline text-headline-sm text-on-surface leading-none">
                  PARLA International
                </p>
                <p className="font-label text-label-sm text-secondary mt-1">
                  Pan-African Religious Leaders Assembly
                </p>
              </div>
            </div>

            {/* Flexible Tablet/Desktop Visual + Motto Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 items-center">
              <BotanicalEmblem />
              <div className="flex flex-col gap-2">
                <p className="font-headline text-headline-md text-primary text-balance">
                  United in Faith. Rooted in Africa. Committed to Transformation.
                </p>
              </div>
            </div>
          </div>

          {/* Support & Privacy Reassurance */}
          <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-start sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[18px] text-primary shrink-0"
                aria-hidden="true"
              >
                verified_user
              </span>
              <p className="font-body text-body-sm text-on-surface-variant">
                Confidential Secretariat handling.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenModal('support')}
              className="inline-flex items-center gap-2 font-label text-label-md text-primary hover:underline w-fit"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                support_agent
              </span>
              <span>Contact PARLA Support</span>
            </button>
          </div>
        </aside>

        {/* Right Form Workspace */}
        <section className="w-full min-w-0 lg:col-span-7 p-4 sm:p-8 lg:p-12 flex flex-col justify-between gap-6 sm:gap-8">
          {!settings.registrationOpen ? (
            <div className="flex flex-col items-start gap-4 py-6">
              <div className="w-12 h-12 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  event_busy
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="font-headline text-headline-lg text-on-surface">
                  Delegate Registration Currently Paused
                </h1>
                <p className="font-body text-body-md text-on-surface-variant max-w-prose">
                  Public registration for {settings.assemblyTitle} is temporarily closed by the
                  Secretariat. Please contact PARLA Support for urgent accreditation inquiries.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onOpenModal('support')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover min-h-[44px] font-label text-label-lg"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    chat
                  </span>
                  <span>Contact PARLA Support</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={onOpenAdminPortal}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low min-h-[44px] font-label text-label-lg"
                >
                  <span>Secretariat Portal</span>
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6 flex-1 justify-between">
              <div className="flex flex-col gap-6">
                {/* Form Header (Desktop/Tablet) */}
                <header className="hidden sm:flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-sm uppercase tracking-wider text-secondary">
                      Participant Registration
                    </span>
                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline shrink-0"
                    >
                      {sampleFilled ? (
                        <>
                          <span
                            className="material-symbols-outlined text-[16px]"
                            aria-hidden="true"
                          >
                            check
                          </span>
                          <span>Sample details applied</span>
                        </>
                      ) : (
                        <span>Fill sample details</span>
                      )}
                    </button>
                  </div>
                  <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                    Assembly Delegate Registration
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
                    Complete three quick steps to register.
                  </p>
                </header>

                {/* Three-Stage Progress Indicator (Desktop & Tablet) */}
                <nav
                  aria-label="Registration progress"
                  className="hidden sm:block py-3 border-y border-outline-variant"
                >
                  <ol className="grid grid-cols-3 items-start gap-3 relative">
                    <div
                      className="absolute top-4 left-[16.66%] right-[16.66%] h-1 bg-outline-variant z-0 overflow-hidden rounded-full"
                      aria-hidden="true"
                    >
                      <motion.div
                        className="h-full w-full bg-primary origin-left"
                        initial={false}
                        animate={{ scaleX: stepMeta.desktopFillScale }}
                        transition={{ duration: 0.3, ease: STEP_EASE }}
                      />
                    </div>

                    {[
                      { num: 1 as const, label: 'Personal Information' },
                      { num: 2 as const, label: 'Ministry Information' },
                      { num: 3 as const, label: 'Review & Submit' },
                    ].map((item) => {
                      const isDone = step > item.num;
                      const isActive = step === item.num;

                      return (
                        <li
                          key={item.num}
                          className="flex flex-col items-center text-center gap-2 relative z-10"
                        >
                          <button
                            type="button"
                            disabled={!isDone}
                            onClick={() => isDone && goToStep(item.num)}
                            aria-current={isActive ? 'step' : undefined}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-state-change ${
                              isDone
                                ? 'bg-primary text-on-primary cursor-pointer hover:bg-primary-hover'
                                : isActive
                                  ? 'bg-primary text-on-primary ring-4 ring-heritage-gold/25 cursor-default'
                                  : 'bg-surface-container text-on-surface-variant border border-outline-variant cursor-default'
                            }`}
                          >
                            {isDone ? (
                              <motion.span
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.2, ease: STEP_EASE }}
                                className="material-symbols-outlined text-[18px]"
                                aria-hidden="true"
                              >
                                check
                              </motion.span>
                            ) : (
                              <span className="font-label text-label-md">{item.num}</span>
                            )}
                          </button>
                          <span
                            className={`font-label text-label-md transition-colors duration-state-change ${
                              isDone
                                ? 'text-primary'
                                : isActive
                                  ? 'text-on-surface font-semibold'
                                  : 'text-on-surface-variant'
                            }`}
                          >
                            {item.label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </nav>

                {/* Compact Mobile Progress Indicator */}
                <div className="sm:hidden flex flex-col gap-2 pb-4 border-b border-outline-variant">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-primary truncate">
                      {stepMeta.mobileTitle}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant shrink-0">
                      {stepMeta.mobileRemaining}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                    <motion.div
                      className="h-full w-full bg-primary rounded-full origin-left"
                      initial={false}
                      animate={{ scaleX: stepMeta.mobileBarScale }}
                      transition={{ duration: 0.3, ease: STEP_EASE }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    {[
                      { num: 1 as const, label: 'Personal' },
                      { num: 2 as const, label: 'Ministry' },
                      { num: 3 as const, label: 'Review' },
                    ].map((item) => {
                      const isDone = step > item.num;
                      const isActive = step === item.num;
                      return (
                        <button
                          key={item.num}
                          type="button"
                          disabled={!isDone}
                          onClick={() => isDone && goToStep(item.num)}
                          className="flex items-center gap-1 text-left disabled:cursor-default"
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-state-change ${
                              isDone
                                ? 'bg-primary text-on-primary'
                                : isActive
                                  ? 'bg-primary text-on-primary ring-2 ring-heritage-gold/40'
                                  : 'bg-surface-container text-on-surface-variant border border-outline-variant'
                            }`}
                          >
                            {isDone ? (
                              <span
                                className="material-symbols-outlined text-[13px]"
                                aria-hidden="true"
                              >
                                check
                              </span>
                            ) : (
                              <span className="font-label text-label-sm">{item.num}</span>
                            )}
                          </span>
                          <span
                            className={`font-label text-label-sm truncate ${
                              isDone
                                ? 'text-primary'
                                : isActive
                                  ? 'text-on-surface'
                                  : 'text-on-surface-variant'
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Heading & Intro */}
                <div className="sm:hidden flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <h1 className="font-headline text-display-lg-mobile text-on-surface text-balance">
                      {stepMeta.mobileHeading}
                    </h1>
                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="font-label text-label-md text-primary hover:underline shrink-0"
                    >
                      {sampleFilled ? 'Applied' : 'Sample'}
                    </button>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {stepMeta.mobileIntro}
                  </p>
                </div>

                {/* Form Error Banner */}
                <AnimatePresence>
                  {showErrorBanner && (
                    <motion.div
                      key="form-error-banner"
                      role="alert"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: STEP_EASE }}
                      className="rounded-md bg-error-container border border-error/30 p-4 flex items-start gap-3"
                    >
                      <span
                        className="material-symbols-outlined text-[20px] text-error shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        error
                      </span>
                      <div>
                        <p className="font-title text-title-sm text-on-error-container">
                          Please complete the required fields
                        </p>
                        <p className="font-body text-body-sm text-on-error-container mt-1">
                          Review the highlighted fields below before continuing.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Multi-Step Form */}
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  handleContinue();
                }}
                className="flex flex-col gap-6"
              >
                <div className="overflow-hidden">
                  <AnimatePresence mode="wait" custom={direction}>
                    {step === 1 && (
                      <motion.div
                        key="step-1"
                        custom={direction}
                        initial={{ opacity: 0, x: direction * 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction * -18 }}
                        transition={{ duration: 0.22, ease: STEP_EASE }}
                        className="flex flex-col gap-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-lg text-on-surface">
                              First name <span className="text-error" aria-hidden="true">*</span>
                            </span>
                            <input
                              type="text"
                              required
                              autoComplete="given-name"
                              placeholder="e.g. Samuel"
                              value={draft.firstName}
                              aria-invalid={errors.firstName ? 'true' : undefined}
                              onChange={(e) => {
                                setDraft((d) => ({ ...d, firstName: e.target.value }));
                                clearFieldError('firstName');
                              }}
                              className={inputClass(errors.firstName)}
                            />
                            {errors.firstName && (
                              <span className="font-body text-body-sm text-error">
                                Please enter your first name
                              </span>
                            )}
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-lg text-on-surface">
                              Last name <span className="text-error" aria-hidden="true">*</span>
                            </span>
                            <input
                              type="text"
                              required
                              autoComplete="family-name"
                              placeholder="e.g. Mensah"
                              value={draft.lastName}
                              aria-invalid={errors.lastName ? 'true' : undefined}
                              onChange={(e) => {
                                setDraft((d) => ({ ...d, lastName: e.target.value }));
                                clearFieldError('lastName');
                              }}
                              className={inputClass(errors.lastName)}
                            />
                            {errors.lastName && (
                              <span className="font-body text-body-sm text-error">
                                Please enter your last name
                              </span>
                            )}
                          </label>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-lg text-on-surface">
                            Email address <span className="text-error" aria-hidden="true">*</span>
                          </span>
                          <div className="relative flex items-center">
                            <span
                              aria-hidden="true"
                              className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-4 pointer-events-none"
                            >
                              mail
                            </span>
                            <input
                              type="email"
                              required
                              inputMode="email"
                              autoComplete="email"
                              placeholder="name@ministry.org"
                              value={draft.email}
                              aria-invalid={errors.email ? 'true' : undefined}
                              onChange={(e) => {
                                setDraft((d) => ({ ...d, email: e.target.value }));
                                clearFieldError('email');
                              }}
                              className={iconInputClass(errors.email)}
                            />
                          </div>
                          {errors.email && (
                            <span className="font-body text-body-sm text-error">
                              Please enter a valid email address
                            </span>
                          )}
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-lg text-on-surface">
                              WhatsApp number <span className="text-error" aria-hidden="true">*</span>
                            </span>
                            <div className="relative flex items-center">
                              <span
                                aria-hidden="true"
                                className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-4 pointer-events-none"
                              >
                                chat
                              </span>
                              <input
                                type="tel"
                                required
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="+233 24 000 0000"
                                value={draft.whatsapp}
                                aria-invalid={errors.whatsapp ? 'true' : undefined}
                                onChange={(e) => {
                                  setDraft((d) => ({ ...d, whatsapp: e.target.value }));
                                  clearFieldError('whatsapp');
                                }}
                                className={iconInputClass(errors.whatsapp)}
                              />
                            </div>
                            <span className="font-body text-body-sm text-on-surface-variant">
                              Include country code (e.g. +233)
                            </span>
                            {errors.whatsapp && (
                              <span className="font-body text-body-sm text-error">
                                Please enter your WhatsApp number with country code
                              </span>
                            )}
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-lg text-on-surface">
                              Country of residence{' '}
                              <span className="text-error" aria-hidden="true">
                                *
                              </span>
                            </span>
                            <select
                              required
                              value={draft.country}
                              aria-invalid={errors.country ? 'true' : undefined}
                              onChange={(e) => {
                                setDraft((d) => ({ ...d, country: e.target.value }));
                                clearFieldError('country');
                              }}
                              className={inputClass(errors.country)}
                            >
                              <option value="">Select your country</option>
                              {COUNTRY_OPTIONS.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            {errors.country && (
                              <span className="font-body text-body-sm text-error">
                                Please select your country of residence
                              </span>
                            )}
                          </label>
                        </div>
                      </motion.div>
                    )}

                    {step === 2 && (
                      <motion.div
                        key="step-2"
                        custom={direction}
                        initial={{ opacity: 0, x: direction * 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction * -18 }}
                        transition={{ duration: 0.22, ease: STEP_EASE }}
                        className="flex flex-col gap-4"
                      >
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-lg text-on-surface">
                            Ministry / Organisation name{' '}
                            <span className="text-error" aria-hidden="true">
                              *
                            </span>
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Grace Covenant Assembly"
                            value={draft.ministry}
                            aria-invalid={errors.ministry ? 'true' : undefined}
                            onChange={(e) => {
                              setDraft((d) => ({ ...d, ministry: e.target.value }));
                              clearFieldError('ministry');
                            }}
                            className={inputClass(errors.ministry)}
                          />
                          {errors.ministry && (
                            <span className="font-body text-body-sm text-error">
                              Please enter your ministry or organisation name
                            </span>
                          )}
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-lg text-on-surface">
                            Position or leadership role{' '}
                            <span className="text-error" aria-hidden="true">
                              *
                            </span>
                          </span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Senior Pastor, Bishop, General Secretary"
                            value={draft.role}
                            aria-invalid={errors.role ? 'true' : undefined}
                            onChange={(e) => {
                              setDraft((d) => ({ ...d, role: e.target.value }));
                              clearFieldError('role');
                            }}
                            className={inputClass(errors.role)}
                          />
                          {errors.role && (
                            <span className="font-body text-body-sm text-error">
                              Please enter your position or leadership role
                            </span>
                          )}
                        </label>

                        {/* Accommodation Required */}
                        <fieldset className="flex flex-col gap-2">
                          <legend className="font-label text-label-lg text-on-surface">
                            Do you need accommodation?{' '}
                            <span className="text-error" aria-hidden="true">
                              *
                            </span>
                          </legend>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {(
                              [
                                {
                                  value: 'yes' as const,
                                  label: 'Yes, I need accommodation',
                                  icon: 'hotel',
                                },
                                {
                                  value: 'no' as const,
                                  label: 'No, own arrangement',
                                  icon: 'check_circle',
                                },
                              ] as const
                            ).map((option) => {
                              const selected = draft.needsAccommodation === option.value;
                              return (
                                <label
                                  key={option.value}
                                  className={`cursor-pointer rounded border px-4 py-3 min-h-[44px] flex items-center gap-3 transition-colors duration-state-change ${
                                    selected
                                      ? 'border-primary bg-primary-container/60 text-on-surface ring-2 ring-primary/20'
                                      : errors.needsAccommodation
                                        ? 'border-error bg-error-container/30 text-on-surface'
                                        : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="needsAccommodation"
                                    value={option.value}
                                    checked={selected}
                                    onChange={() => {
                                      setDraft((d) => ({
                                        ...d,
                                        needsAccommodation: option.value,
                                        accommodationTier:
                                          option.value === 'no' ? '' : d.accommodationTier,
                                      }));
                                      clearFieldError('needsAccommodation');
                                      if (option.value === 'no') {
                                        clearFieldError('accommodationTier');
                                      }
                                    }}
                                    className="sr-only"
                                  />
                                  <span
                                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                                      selected ? 'text-primary' : 'text-on-surface-variant'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {option.icon}
                                  </span>
                                  <span className="font-label text-label-md">{option.label}</span>
                                </label>
                              );
                            })}
                          </div>
                          {errors.needsAccommodation && (
                            <span className="font-body text-body-sm text-error">
                              Please indicate whether you require accommodation
                            </span>
                          )}
                        </fieldset>

                        {/* Accommodation USD Budget Limit */}
                        <AnimatePresence initial={false}>
                          {draft.needsAccommodation === 'yes' && (
                            <motion.fieldset
                              key="accommodation-tier-fieldset"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: STEP_EASE }}
                              className="overflow-hidden flex flex-col gap-2"
                            >
                              <legend className="font-label text-label-lg text-on-surface pt-1">
                                Preferred accommodation limit (USD){' '}
                                <span className="text-error" aria-hidden="true">
                                  *
                                </span>
                              </legend>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {(
                                  [
                                    {
                                      value: 'Lodge ($60 USD)' as AccommodationTier,
                                      title: 'Lodge · $60 USD',
                                      sub: 'Up to $60 USD per night',
                                    },
                                    {
                                      value: 'Hotel ($100–$200 USD)' as AccommodationTier,
                                      title: 'Hotel · $100–$200 USD',
                                      sub: '$100 to $200 USD per night',
                                    },
                                  ] as const
                                ).map((tier) => {
                                  const selected = draft.accommodationTier === tier.value;
                                  return (
                                    <label
                                      key={tier.value}
                                      className={`cursor-pointer rounded border px-4 py-3 min-h-[44px] flex items-start gap-3 transition-colors duration-state-change ${
                                        selected
                                          ? 'border-primary bg-primary-container/60 text-on-surface ring-2 ring-primary/20'
                                          : errors.accommodationTier
                                            ? 'border-error bg-error-container/30 text-on-surface'
                                            : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name="accommodationTier"
                                        value={tier.value}
                                        checked={selected}
                                        onChange={() => {
                                          setDraft((d) => ({ ...d, accommodationTier: tier.value }));
                                          clearFieldError('accommodationTier');
                                        }}
                                        className="mt-1 text-primary focus:ring-primary"
                                      />
                                      <span className="flex flex-col">
                                        <span className="font-label text-label-md text-on-surface">
                                          {tier.title}
                                        </span>
                                        <span className="font-body text-body-sm text-on-surface-variant">
                                          {tier.sub}
                                        </span>
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                              {errors.accommodationTier && (
                                <span className="font-body text-body-sm text-error">
                                  Please select a USD accommodation limit
                                </span>
                              )}
                            </motion.fieldset>
                          )}
                        </AnimatePresence>

                        {/* Transport Required */}
                        <fieldset className="flex flex-col gap-2">
                          <legend className="font-label text-label-lg text-on-surface">
                            Do you need local transport?{' '}
                            <span className="text-error" aria-hidden="true">
                              *
                            </span>
                          </legend>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {(
                              [
                                {
                                  value: 'yes' as const,
                                  label: 'Yes, I need transport',
                                  icon: 'directions_bus',
                                },
                                {
                                  value: 'no' as const,
                                  label: 'No, thank you',
                                  icon: 'check_circle',
                                },
                              ] as const
                            ).map((option) => {
                              const selected = draft.needsTransport === option.value;
                              return (
                                <label
                                  key={option.value}
                                  className={`cursor-pointer rounded border px-4 py-3 min-h-[44px] flex items-center gap-3 transition-colors duration-state-change ${
                                    selected
                                      ? 'border-primary bg-primary-container/60 text-on-surface ring-2 ring-primary/20'
                                      : errors.needsTransport
                                        ? 'border-error bg-error-container/30 text-on-surface'
                                        : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="needsTransport"
                                    value={option.value}
                                    checked={selected}
                                    onChange={() => {
                                      setDraft((d) => ({ ...d, needsTransport: option.value }));
                                      clearFieldError('needsTransport');
                                    }}
                                    className="sr-only"
                                  />
                                  <span
                                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                                      selected ? 'text-primary' : 'text-on-surface-variant'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {option.icon}
                                  </span>
                                  <span className="font-label text-label-md">{option.label}</span>
                                </label>
                              );
                            })}
                          </div>
                          {errors.needsTransport && (
                            <span className="font-body text-body-sm text-error">
                              Please indicate whether you require transport
                            </span>
                          )}
                        </fieldset>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-lg text-on-surface">
                            Additional relevant information{' '}
                            <span className="text-on-surface-variant font-normal">(optional)</span>
                          </span>
                          <textarea
                            rows={3}
                            placeholder="Accessibility needs or language preferences"
                            value={draft.additionalInfo}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, additionalInfo: e.target.value }))
                            }
                            className={inputClass(false)}
                          />
                        </label>
                      </motion.div>
                    )}

                    {step === 3 && (
                      <motion.div
                        key="step-3"
                        custom={direction}
                        initial={{ opacity: 0, x: direction * 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: direction * -18 }}
                        transition={{ duration: 0.22, ease: STEP_EASE }}
                        className="flex flex-col gap-4"
                      >
                        <article className="bg-surface-container-low rounded-md border border-outline-variant p-4 sm:p-6 flex flex-col gap-3">
                          <header className="flex items-center justify-between gap-3 border-b border-outline-variant pb-3">
                            <h2 className="font-headline text-headline-sm text-on-surface">
                              Personal Information
                            </h2>
                            <button
                              type="button"
                              onClick={() => goToStep(1)}
                              className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
                            >
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                edit
                              </span>
                              <span>Edit</span>
                            </button>
                          </header>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Full Name
                              </p>
                              <p className="font-body text-body-md text-on-surface">
                                {draft.firstName.trim()} {draft.lastName.trim()}
                              </p>
                            </div>
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Email Address
                              </p>
                              <p className="font-body text-body-md text-on-surface break-all">
                                {draft.email.trim()}
                              </p>
                            </div>
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                WhatsApp Number
                              </p>
                              <p className="font-body text-body-md text-on-surface tabular-nums">
                                {draft.whatsapp.trim()}
                              </p>
                            </div>
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Country of Residence
                              </p>
                              <p className="font-body text-body-md text-on-surface">
                                {draft.country}
                              </p>
                            </div>
                          </div>
                        </article>

                        <article className="bg-surface-container-low rounded-md border border-outline-variant p-4 sm:p-6 flex flex-col gap-3">
                          <header className="flex items-center justify-between gap-3 border-b border-outline-variant pb-3">
                            <h2 className="font-headline text-headline-sm text-on-surface">
                              Ministry Information
                            </h2>
                            <button
                              type="button"
                              onClick={() => goToStep(2)}
                              className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
                            >
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                edit
                              </span>
                              <span>Edit</span>
                            </button>
                          </header>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Ministry / Organisation
                              </p>
                              <p className="font-body text-body-md text-on-surface">
                                {draft.ministry.trim()}
                              </p>
                            </div>
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Leadership Role
                              </p>
                              <p className="font-body text-body-md text-on-surface">
                                {draft.role.trim()}
                              </p>
                            </div>
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Accommodation
                              </p>
                              <p className="font-body text-body-md text-on-surface">
                                {draft.needsAccommodation === 'yes'
                                  ? `Required (${draft.accommodationTier})`
                                  : 'Not required'}
                              </p>
                            </div>
                            <div>
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Transport
                              </p>
                              <p className="font-body text-body-md text-on-surface">
                                {draft.needsTransport === 'yes' ? 'Required' : 'Not required'}
                              </p>
                            </div>
                            <div className="sm:col-span-2">
                              <p className="font-label text-label-sm text-on-surface-variant">
                                Additional Information
                              </p>
                              <p className="font-body text-body-md text-on-surface-variant">
                                {draft.additionalInfo.trim() || 'None provided'}
                              </p>
                            </div>
                          </div>
                        </article>

                        <div className="flex flex-col gap-3 pt-2">
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={draft.privacyAck}
                              onChange={(e) => {
                                setDraft((d) => ({ ...d, privacyAck: e.target.checked }));
                                clearFieldError('ack');
                              }}
                              className="mt-1 rounded border-outline-variant text-primary focus:ring-primary"
                            />
                            <span className="font-body text-body-sm text-on-surface">
                              I acknowledge the{' '}
                              <button
                                type="button"
                                onClick={() => onOpenModal('privacy')}
                                className="text-primary underline"
                              >
                                PARLA Privacy Notice
                              </button>
                              .
                            </span>
                          </label>
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={draft.termsAck}
                              onChange={(e) => {
                                setDraft((d) => ({ ...d, termsAck: e.target.checked }));
                                clearFieldError('ack');
                              }}
                              className="mt-1 rounded border-outline-variant text-primary focus:ring-primary"
                            />
                            <span className="font-body text-body-sm text-on-surface">
                              I agree to the{' '}
                              <button
                                type="button"
                                onClick={() => onOpenModal('terms')}
                                className="text-primary underline"
                              >
                                PARLA Assembly Terms &amp; Conditions
                              </button>
                              .
                            </span>
                          </label>
                          {errors.ack && (
                            <span className="font-body text-body-sm text-error">
                              Please acknowledge both to submit.
                            </span>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Navigation Footer Buttons */}
                {/* Mobile 2-col layout (<sm) */}
                <div className="sm:hidden grid grid-cols-2 gap-3 pt-3 border-t border-outline-variant">
                  <motion.button
                    type="button"
                    whileTap={step === 1 ? undefined : { scale: 0.985 }}
                    disabled={step === 1}
                    onClick={handleBack}
                    className={`inline-flex items-center justify-center gap-1 px-4 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low min-h-[44px] transition-colors duration-state-change ${
                      step === 1 ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_back
                    </span>
                    <span className="font-label text-label-lg">Back</span>
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.985 }}
                    className="inline-flex items-center justify-center gap-1 px-4 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover min-h-[44px] transition-colors duration-state-change"
                  >
                    <span className="font-label text-label-lg">{stepMeta.mobileContinueLabel}</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </motion.button>
                </div>

                {/* Desktop/Tablet Footer (sm+) */}
                <div className="hidden sm:flex items-center justify-between gap-3 pt-4 border-t border-outline-variant">
                  {step > 1 && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={handleBack}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change min-h-[44px]"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        arrow_back
                      </span>
                      <span className="font-label text-label-lg">Back</span>
                    </motion.button>
                  )}
                  <div className="ml-auto flex items-center gap-3">
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.985 }}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change min-h-[44px]"
                    >
                      <span className="font-label text-label-lg">{stepMeta.continueLabel}</span>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </motion.button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>

      {/* Mobile Privacy Footer (<sm) */}
      <footer className="sm:hidden flex flex-col items-center text-center gap-1 pt-4 pb-3 max-w-xl">
        <p className="font-body text-body-sm text-on-surface-variant">
          United in Faith. Rooted in Africa. Committed to Transformation.
        </p>
      </footer>
    </main>
  );
}
