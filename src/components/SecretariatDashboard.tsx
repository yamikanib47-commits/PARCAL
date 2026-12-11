import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import {
  ARCHIVE_BASELINE,
  DEFAULT_PORTAL_SETTINGS,
  formatCurrentAssemblyDate,
  getStatusBadgeClasses,
} from '../data/parlaStore';
import {
  AdminSection,
  ParticipantRecord,
  PortalSettings,
  RegistrationStatus,
  WhatsAppLogEntry,
} from '../types/parla';
import { BrandCrest } from './BrandAssets';

interface SecretariatDashboardProps {
  participants: ParticipantRecord[];
  whatsappLogs: WhatsAppLogEntry[];
  settings: PortalSettings;
  initialSelectedRef?: string;
  onUpdateStatus: (ref: string, status: RegistrationStatus) => void;
  onUpdateSecretariatNote: (ref: string, note: string) => void;
  onAddWhatsAppLog: (entry: Omit<WhatsAppLogEntry, 'id' | 'sentAt'>) => void;
  onUpdateSettings: (next: PortalSettings) => void;
  onResetDemoData: () => void;
  onSwitchToRegistration: () => void;
}

const NAV_ITEMS: { id: AdminSection; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'registrations', label: 'Registrations', icon: 'how_to_reg' },
  { id: 'ministries', label: 'Ministries', icon: 'account_balance' },
  { id: 'communications', label: 'WhatsApp Desk', icon: 'chat' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const DASH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function SecretariatDashboard({
  participants,
  whatsappLogs,
  settings,
  initialSelectedRef,
  onUpdateStatus,
  onUpdateSecretariatNote,
  onAddWhatsAppLog,
  onUpdateSettings,
  onResetDemoData,
  onSwitchToRegistration,
}: SecretariatDashboardProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [selectedRef, setSelectedRef] = useState<string>(
    initialSelectedRef || participants[0]?.ref || 'PARLA-2026-0419'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RegistrationStatus>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');

  const [noteDraft, setNoteDraft] = useState<string>('');
  const [editingNoteRef, setEditingNoteRef] = useState<string | null>(null);

  // WhatsApp Desk state
  const [waRecipientRef, setWaRecipientRef] = useState<string>(
    participants.find((p) => p.status === 'Clarification')?.ref || participants[0]?.ref || ''
  );
  const [waTemplate, setWaTemplate] = useState<
    'Admission Confirmation' | 'Clarification Request' | 'Roundtable Invitation' | 'Custom Message'
  >('Clarification Request');
  const [waMessage, setWaMessage] = useState<string>('');
  const [waFeedback, setWaFeedback] = useState<string | null>(null);
  const [lastSentWaUrl, setLastSentWaUrl] = useState<string | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<PortalSettings>(settings);
  const [settingsSavedBanner, setSettingsSavedBanner] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  // Compute reactive KPI metrics anchored on baseline
  const metrics = useMemo(() => {
    const pendingInList = participants.filter((p) => p.status === 'Pending').length;
    const approvedInList = participants.filter((p) => p.status === 'Approved').length;
    const uniqueCountriesInList = new Set(participants.map((p) => p.country)).size;

    const totalCount = ARCHIVE_BASELINE.totalBase + participants.length;
    const pendingCount = ARCHIVE_BASELINE.pendingBase + pendingInList;
    const approvedCount = ARCHIVE_BASELINE.approvedBase + approvedInList;
    const recentCount = ARCHIVE_BASELINE.recentBase + participants.length;
    const countryCount = ARCHIVE_BASELINE.countriesBase + uniqueCountriesInList;
    const approvedPct = totalCount > 0 ? ((approvedCount / totalCount) * 100).toFixed(1) : '0.0';
    const extraSinceYesterday = 6 + Math.max(0, participants.length - 5);

    return {
      totalCount,
      pendingCount,
      approvedCount,
      recentCount,
      countryCount,
      approvedPct,
      extraSinceYesterday,
    };
  }, [participants]);

  const availableCountries = useMemo(() => {
    return Array.from(new Set(participants.map((p) => p.country))).sort();
  }, [participants]);

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchCountry = countryFilter === 'all' || p.country === countryFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.ministry.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q);
      return matchStatus && matchCountry && matchQuery;
    });
  }, [participants, searchQuery, statusFilter, countryFilter]);

  const selectedParticipant = useMemo(() => {
    return (
      participants.find((p) => p.ref === selectedRef) ||
      filteredParticipants[0] ||
      participants[0] ||
      null
    );
  }, [participants, filteredParticipants, selectedRef]);

  const ministryGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        ministry: string;
        country: string;
        delegates: ParticipantRecord[];
      }
    >();
    for (const p of participants) {
      const key = p.ministry.trim().toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.delegates.push(p);
      } else {
        map.set(key, {
          ministry: p.ministry,
          country: p.country,
          delegates: [p],
        });
      }
    }
    const q = searchQuery.trim().toLowerCase();
    return Array.from(map.values()).filter(
      (g) =>
        !q ||
        g.ministry.toLowerCase().includes(q) ||
        g.country.toLowerCase().includes(q) ||
        g.delegates.some((d) => d.name.toLowerCase().includes(q))
    );
  }, [participants, searchQuery]);

  const buildTemplateMessage = (
    p: ParticipantRecord | undefined,
    template: typeof waTemplate
  ): string => {
    if (!p) return '';
    if (template === 'Admission Confirmation') {
      return `Peace and greetings ${p.name}. Your delegate registration (${p.ref}) for ${settings.assemblyTitle} representing ${p.ministry} has been approved by the Secretariat.`;
    }
    if (template === 'Clarification Request') {
      return `Peace and greetings from the PARLA International Secretariat. Regarding registration ${p.ref} (${p.ministry}), could you kindly share your official ministry endorsement letter or confirm your leadership role details?`;
    }
    if (template === 'Roundtable Invitation') {
      return `Greetings ${p.name} (${p.ref}). The Secretariat cordially invites you to join the morning Ecumenical Leadership Roundtable at ${settings.assemblyLocation}. Please reply to confirm attendance.`;
    }
    return `Greetings ${p.name} regarding PARLA registration ${p.ref}: `;
  };

  const activeWaRecipient =
    participants.find((p) => p.ref === waRecipientRef) || participants[0];

  const resolvedWaMessage =
    waMessage || buildTemplateMessage(activeWaRecipient, waTemplate);

  const handleExportCsv = () => {
    const headers = [
      'Reference',
      'Full Name',
      'Ministry / Organisation',
      'Role',
      'Country',
      'Email',
      'WhatsApp',
      'Accommodation',
      'Accommodation Limit (USD)',
      'Transport',
      'Submitted Date',
      'Status',
      'Notes',
    ];
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = filteredParticipants.map((p) =>
      [
        p.ref,
        p.name,
        p.ministry,
        p.role,
        p.country,
        p.email,
        p.whatsapp,
        p.needsAccommodation === undefined
          ? 'Not specified'
          : p.needsAccommodation
            ? 'Yes'
            : 'No',
        p.needsAccommodation ? p.accommodationTier || 'Not specified' : '',
        p.needsTransport === undefined ? 'Not specified' : p.needsTransport ? 'Yes' : 'No',
        p.date,
        p.status,
        p.notes,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `parla-registrations-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportToast(`Exported ${filteredParticipants.length} delegate records to CSV.`);
    setTimeout(() => setExportToast(null), 3500);
  };

  const handleOpenWhatsAppForDelegate = (p: ParticipantRecord) => {
    setWaRecipientRef(p.ref);
    const tpl =
      p.status === 'Approved'
        ? 'Admission Confirmation'
        : p.status === 'Clarification'
          ? 'Clarification Request'
          : 'Roundtable Invitation';
    setWaTemplate(tpl);
    setWaMessage(buildTemplateMessage(p, tpl));
    setMobileDrawerOpen(false);
    setActiveSection('communications');
  };

  const handleSendWhatsApp = () => {
    if (!activeWaRecipient || !resolvedWaMessage.trim()) return;
    onAddWhatsAppLog({
      ref: activeWaRecipient.ref,
      recipientName: activeWaRecipient.name,
      whatsapp: activeWaRecipient.whatsapp,
      templateTitle: waTemplate,
      message: resolvedWaMessage.trim(),
    });
    const cleanPhone = activeWaRecipient.whatsapp.replace(/[^\d]/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      resolvedWaMessage.trim()
    )}`;
    setLastSentWaUrl(waUrl);
    setWaFeedback(
      `Outreach logged for ${activeWaRecipient.name} (${activeWaRecipient.ref}).`
    );
  };

  const handleSelectParticipant = (ref: string, openDrawerOnNarrow: boolean) => {
    setSelectedRef(ref);
    setEditingNoteRef(null);
    if (openDrawerOnNarrow) {
      setMobileDrawerOpen(true);
    }
  };

  const sectionHeaders: Record<AdminSection, { kicker: string; title: string }> = {
    overview: { kicker: 'Assembly Administration', title: 'Participant Registrations' },
    registrations: { kicker: 'Delegate Registry', title: 'All Delegate Applications' },
    ministries: { kicker: 'Institutional Directory', title: 'Represented Ministries' },
    communications: { kicker: 'Delegate Outreach', title: 'WhatsApp Secretariat Desk' },
    settings: { kicker: 'Portal Configuration', title: 'Assembly & Portal Settings' },
  };

  const renderParticipantDetailContent = (p: ParticipantRecord) => (
    <AnimatePresence mode="wait">
      <motion.div
        key={p.ref}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: DASH_EASE }}
        className="flex flex-col gap-6"
      >
        <header className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant">
          <div className="min-w-0">
            <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
              {p.ref}
            </p>
            <h2 className="font-headline text-headline-md text-on-surface mt-1 text-balance">
              {p.name}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant text-balance">
              {p.country} · Submitted {p.date}
            </p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm shrink-0 ${getStatusBadgeClasses(
              p.status
            )}`}
          >
            {p.status}
          </span>
        </header>

        <div className="flex flex-col gap-4">
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">
              Ministry / Organisation
            </p>
            <p className="font-title text-title-sm text-on-surface mt-1">{p.ministry}</p>
          </div>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">Leadership Role</p>
            <p className="font-body text-body-md text-on-surface mt-1">{p.role}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 pt-2 border-t border-outline-variant">
            <div>
              <p className="font-label text-label-sm text-on-surface-variant">Email Address</p>
              <p className="font-body text-body-md text-on-surface break-all mt-1">{p.email}</p>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-variant">
                WhatsApp Number
              </p>
              <p className="font-body text-body-md text-on-surface tabular-nums mt-1">
                {p.whatsapp}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-outline-variant">
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">Accommodation</p>
                <p className="font-body text-body-md text-on-surface mt-1">
                  {p.needsAccommodation === undefined
                    ? 'Not specified'
                    : p.needsAccommodation
                      ? p.accommodationTier
                        ? `Yes · ${p.accommodationTier}`
                        : 'Yes'
                      : 'Not required'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">Transport</p>
                <p className="font-body text-body-md text-on-surface mt-1">
                  {p.needsTransport === undefined
                    ? 'Not specified'
                    : p.needsTransport
                      ? 'Required'
                      : 'Not required'}
                </p>
              </div>
            </div>
            <div>
              <p className="font-label text-label-sm text-on-surface-variant">
                Additional Notes
              </p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1 text-pretty">
                {p.notes || 'None provided'}
              </p>
            </div>

            {activeSection === 'registrations' && (
              <div className="pt-2 border-t border-outline-variant">
                <div className="flex items-center justify-between">
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Secretariat Memo
                  </p>
                  {editingNoteRef !== p.ref && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteRef(p.ref);
                        setNoteDraft(p.secretariatNote || '');
                      }}
                      className="font-label text-label-md text-primary hover:underline"
                    >
                      {p.secretariatNote ? 'Edit' : 'Add memo'}
                    </button>
                  )}
                </div>
                {editingNoteRef === p.ref ? (
                  <div className="mt-1 flex flex-col gap-2">
                    <textarea
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Internal accreditation or protocol memo..."
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest p-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingNoteRef(null)}
                        className="px-3 py-1 rounded border border-outline-variant font-label text-label-md text-on-surface"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSecretariatNote(p.ref, noteDraft.trim());
                          setEditingNoteRef(null);
                        }}
                        className="px-3 py-1 rounded bg-primary text-on-primary font-label text-label-md"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    {p.secretariatNote || 'No internal memo recorded.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Registration Status Controls */}
        <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
          <p className="font-label text-label-sm text-on-surface-variant">
            Update Registration Status
          </p>
          <div className="grid grid-cols-2 gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => onUpdateStatus(p.ref, 'Approved')}
              className="inline-flex items-center justify-center gap-1 px-3 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover min-h-[44px] transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                check
              </span>
              <span className="font-label text-label-md">Approve</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => onUpdateStatus(p.ref, 'Clarification')}
              className="inline-flex items-center justify-center gap-1 px-3 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low min-h-[44px] transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                help_outline
              </span>
              <span className="font-label text-label-md">Clarify</span>
            </motion.button>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={() => handleOpenWhatsAppForDelegate(p)}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded text-primary hover:bg-primary-container/50 min-h-[40px] font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              chat
            </span>
            <span>Message on WhatsApp Desk</span>
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Persistent Deep Emerald Sidebar Navigation */}
      <aside className="lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-primary text-on-primary p-4 lg:p-6 flex flex-col justify-between gap-3 lg:gap-8 shrink-0 z-30">
        <div className="flex flex-col gap-3 lg:gap-8">
          {/* Brand + Mobile Menu Button */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BrandCrest size="md" borderClassName="border-heritage-gold/60" />
              <div>
                <p className="font-headline text-headline-sm text-on-primary leading-none">
                  PARLA
                </p>
                <p className="font-label text-label-sm text-heritage-gold mt-1">
                  Secretariat Portal
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-10 h-10 rounded flex items-center justify-center text-on-primary hover:bg-on-primary/10 transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>

          {/* Desktop Nav (Always Visible on lg+) */}
          <nav aria-label="Dashboard navigation" className="hidden lg:flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`relative w-full text-left flex items-center gap-3 px-4 py-3 rounded transition-colors duration-state-change whitespace-nowrap ${
                    isActive
                      ? 'text-on-primary'
                      : 'text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-sidebar-active"
                      transition={{ duration: 0.2, ease: DASH_EASE }}
                      className="absolute inset-0 rounded bg-on-primary/15 border-l-2 border-heritage-gold"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className="material-symbols-outlined text-[20px] relative z-10"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Animated Mobile/Tablet Dropdown Nav */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                key="mobile-nav-drawer"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: DASH_EASE }}
                className="lg:hidden flex flex-col gap-3 pt-2 border-t border-on-primary/20"
              >
                <nav
                  aria-label="Mobile dashboard navigation"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-1"
                >
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded transition-colors duration-state-change whitespace-nowrap ${
                          isActive
                            ? 'bg-on-primary/15 text-on-primary border-l-2 border-heritage-gold'
                            : 'text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="font-label text-label-lg">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-on-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-heritage-gold/25 text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                      DK
                    </div>
                    <div>
                      <p className="font-label text-label-md text-on-primary">
                        Dr. Kwame Boateng
                      </p>
                      <p className="font-body text-body-sm text-on-primary/75">
                        Secretariat Director
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSwitchToRegistration}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-on-primary/10 text-on-primary hover:bg-on-primary/20 font-label text-label-md min-h-[40px]"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      assignment_add
                    </span>
                    <span>Delegate Form</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop Admin Profile & Public Form Switcher */}
        <div className="hidden lg:flex flex-col gap-3 pt-4 border-t border-on-primary/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-heritage-gold/25 text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
              DK
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-md text-on-primary truncate">
                Dr. Kwame Boateng
              </p>
              <p className="font-body text-body-sm text-on-primary/75 truncate">
                Secretariat Director
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onSwitchToRegistration}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-on-primary/10 text-on-primary hover:bg-on-primary/20 transition-colors duration-state-change font-label text-label-md min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              assignment_add
            </span>
            <span>Delegate Registration Form</span>
          </motion.button>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <main className="flex-1 min-w-0 w-full max-w-[1600px] mx-auto px-3 py-4 sm:p-6 lg:p-8 flex flex-col gap-6 lg:gap-8">
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-label text-label-sm uppercase tracking-wider text-secondary">
              {sectionHeaders[activeSection].kicker}
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface mt-1">
              {sectionHeaders[activeSection].title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {(activeSection === 'overview' || activeSection === 'registrations') && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low min-h-[44px] transition-colors duration-state-change flex-1 sm:flex-initial"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-lg whitespace-nowrap">Export CSV</span>
              </motion.button>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onSwitchToRegistration}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover min-h-[44px] transition-colors duration-state-change flex-1 sm:flex-initial"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                person_add
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">
                New Registration
              </span>
            </motion.button>
          </div>
        </header>

        <AnimatePresence>
          {exportToast && (
            <motion.div
              key="export-toast"
              role="status"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: DASH_EASE }}
              className="rounded-md bg-success-container border border-primary/20 px-4 py-3 flex items-center gap-2 text-on-success-container"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-sm">{exportToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Smooth Section Switcher */}
        <AnimatePresence mode="wait">
          {(activeSection === 'overview' || activeSection === 'registrations') && (
            <motion.div
              key={`section-${activeSection}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: DASH_EASE }}
              className="flex flex-col gap-6 lg:gap-8"
            >
              {activeSection === 'overview' && (
                <section
                  aria-label="Registration overview statistics"
                  className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch"
                >
                  {[
                    {
                      title: 'Total Registrations',
                      icon: 'groups',
                      iconColor: 'text-primary',
                      value: metrics.totalCount,
                      sub: `${metrics.countryCount} countries`,
                    },
                    {
                      title: 'Pending Review',
                      icon: 'pending_actions',
                      iconColor: 'text-secondary',
                      value: metrics.pendingCount,
                      sub: 'Awaiting review',
                    },
                    {
                      title: 'Approved',
                      icon: 'verified',
                      iconColor: 'text-primary',
                      value: metrics.approvedCount,
                      sub: `${metrics.approvedPct}% approved`,
                    },
                    {
                      title: 'Recent (7 Days)',
                      icon: 'schedule',
                      iconColor: 'text-primary',
                      value: metrics.recentCount,
                      sub: `+${metrics.extraSinceYesterday} since yesterday`,
                    },
                  ].map((stat, idx) => (
                    <motion.article
                      key={stat.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: idx * 0.04, ease: DASH_EASE }}
                      className="h-full bg-surface-container-lowest rounded-lg border border-outline-variant p-4 sm:p-6 flex flex-col justify-between gap-2"
                    >
                      <header className="flex items-center justify-between gap-2">
                        <h2 className="font-label text-label-md text-on-surface-variant">
                          {stat.title}
                        </h2>
                        <span
                          className={`material-symbols-outlined text-[20px] ${stat.iconColor} shrink-0`}
                          aria-hidden="true"
                        >
                          {stat.icon}
                        </span>
                      </header>
                      <div>
                        <p className="font-headline text-headline-md sm:text-headline-lg text-on-surface tabular-nums">
                          {stat.value}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {stat.sub}
                        </p>
                      </div>
                    </motion.article>
                  ))}
                </section>
              )}

              {/* Records Table / Mobile Cards + Individual Participant Detail Split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left: Search, Filter & Participant List/Table */}
                <section className="xl:col-span-8 bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden flex flex-col">
                  <div className="p-4 sm:p-6 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 sm:max-w-sm flex items-center">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3 pointer-events-none"
                      >
                        search
                      </span>
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search name, ministry, or reference..."
                        className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-12 pr-4 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {activeSection === 'registrations' && (
                        <select
                          aria-label="Filter by country"
                          value={countryFilter}
                          onChange={(e) => setCountryFilter(e.target.value)}
                          className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-label text-label-md text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none flex-1 sm:flex-initial"
                        >
                          <option value="all">All Countries</option>
                          {availableCountries.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      )}
                      <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) =>
                          setStatusFilter(e.target.value as 'all' | RegistrationStatus)
                        }
                        className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-label text-label-md text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none flex-1 sm:flex-initial"
                      >
                        <option value="all">All Statuses</option>
                        <option value="Pending">Pending Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Clarification">Needs Clarification</option>
                      </select>
                    </div>
                  </div>

                  {filteredParticipants.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center gap-3">
                      <span
                        className="material-symbols-outlined text-[36px] text-on-surface-variant"
                        aria-hidden="true"
                      >
                        person_search
                      </span>
                      <div>
                        <p className="font-title text-title-md text-on-surface">
                          No matching registrations
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-1">
                          Try clearing your search filter or status selection.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                          setCountryFilter('all');
                        }}
                        className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-primary hover:bg-surface-container-low"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Mobile Card List (<md) */}
                      <div className="md:hidden divide-y divide-outline-variant">
                        {filteredParticipants.map((p) => {
                          const isSelected = selectedParticipant?.ref === p.ref;
                          return (
                            <button
                              key={p.ref}
                              type="button"
                              onClick={() => handleSelectParticipant(p.ref, true)}
                              className={`w-full text-left p-4 flex flex-col gap-2 transition-colors duration-state-change ${
                                isSelected
                                  ? 'bg-primary-container/50'
                                  : 'hover:bg-surface-container-low'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                                  {p.ref}
                                </span>
                                <span
                                  className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${getStatusBadgeClasses(
                                    p.status
                                  )}`}
                                >
                                  {p.status}
                                </span>
                              </div>
                              <div>
                                <p className="font-body text-body-md font-semibold text-on-surface">
                                  {p.name}
                                </p>
                                <p className="font-body text-body-sm text-on-surface-variant">
                                  {p.ministry} · {p.role}
                                </p>
                              </div>
                              <div className="flex items-center justify-between text-on-surface-variant font-body text-body-sm">
                                <span>
                                  {p.country} · {p.date}
                                </span>
                                <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                                  <span>Inspect</span>
                                  <span
                                    className="material-symbols-outlined text-[16px]"
                                    aria-hidden="true"
                                  >
                                    chevron_right
                                  </span>
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Tablet & Desktop Table (md+) */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-outline-variant bg-surface-container-low">
                              <th scope="col" className="py-3 px-4">
                                <span className="font-label text-label-md text-on-surface-variant">
                                  Reference
                                </span>
                              </th>
                              <th scope="col" className="py-3 px-4">
                                <span className="font-label text-label-md text-on-surface-variant">
                                  Participant
                                </span>
                              </th>
                              <th scope="col" className="py-3 px-4">
                                <span className="font-label text-label-md text-on-surface-variant">
                                  Ministry / Role
                                </span>
                              </th>
                              <th scope="col" className="py-3 px-4">
                                <span className="font-label text-label-md text-on-surface-variant">
                                  Country
                                </span>
                              </th>
                              <th scope="col" className="py-3 px-4">
                                <span className="font-label text-label-md text-on-surface-variant">
                                  Status
                                </span>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant">
                            {filteredParticipants.map((p) => {
                              const isSelected = selectedParticipant?.ref === p.ref;
                              return (
                                <tr
                                  key={p.ref}
                                  onClick={() => handleSelectParticipant(p.ref, true)}
                                  aria-selected={isSelected}
                                  className={`cursor-pointer transition-colors duration-state-change ${
                                    isSelected
                                      ? 'bg-primary-container/60'
                                      : 'hover:bg-surface-container-low'
                                  }`}
                                >
                                  <td className="py-4 px-4 whitespace-nowrap">
                                    <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                                      {p.ref}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4">
                                    <span className="font-body text-body-md font-medium text-on-surface">
                                      {p.name}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4">
                                    <span className="font-body text-body-md text-on-surface-variant">
                                      {p.ministry} · {p.role}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4 whitespace-nowrap">
                                    <span className="font-body text-body-md text-on-surface">
                                      {p.country}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4 whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${getStatusBadgeClasses(
                                        p.status
                                      )}`}
                                    >
                                      {p.status}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </section>

                {/* Desktop Sticky Right Detail Panel (xl+) */}
                <aside
                  aria-label="Selected participant details"
                  className="hidden xl:flex xl:col-span-4 xl:sticky xl:top-6 bg-surface-container-lowest rounded-lg border border-outline-variant p-6 flex-col"
                >
                  {selectedParticipant ? (
                    renderParticipantDetailContent(selectedParticipant)
                  ) : (
                    <p className="font-body text-body-md text-on-surface-variant">
                      Select a delegate from the registry table to inspect details.
                    </p>
                  )}
                </aside>
              </div>
            </motion.div>
          )}

          {/* MINISTRIES VIEW */}
          {activeSection === 'ministries' && (
            <motion.section
              key="section-ministries"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: DASH_EASE }}
              className="flex flex-col gap-6"
            >
              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md flex items-center">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3 pointer-events-none"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter ministries, organisations, or countries..."
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-12 pr-4 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </div>
                <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  {ministryGroups.length} represented ministries
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {ministryGroups.map((group, idx) => {
                  const approvedCount = group.delegates.filter(
                    (d) => d.status === 'Approved'
                  ).length;
                  const lead = group.delegates[0];
                  return (
                    <motion.article
                      key={group.ministry}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: idx * 0.03, ease: DASH_EASE }}
                      className="bg-surface-container-lowest rounded-lg border border-outline-variant p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="font-headline text-headline-sm text-on-surface">
                            {group.ministry}
                          </h2>
                          <span className="font-label text-label-sm text-secondary shrink-0">
                            {group.country}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          Primary Representative: {lead.name} · {lead.role}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {group.delegates.length}{' '}
                          {group.delegates.length === 1 ? 'delegate' : 'delegates'} ·{' '}
                          {approvedCount} approved
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRef(lead.ref);
                            setSearchQuery(group.ministry);
                            setActiveSection('registrations');
                          }}
                          className="font-label text-label-md text-primary hover:underline shrink-0"
                        >
                          Inspect Record
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* WHATSAPP DESK VIEW */}
          {activeSection === 'communications' && (
            <motion.div
              key="section-communications"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: DASH_EASE }}
              className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
            >
              {/* Compose Outreach */}
              <section className="xl:col-span-7 bg-surface-container-lowest rounded-lg border border-outline-variant p-4 sm:p-6 flex flex-col gap-4">
                <header className="pb-3 border-b border-outline-variant">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Compose Delegate Message
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Prepare official Secretariat accreditation or clarification updates via WhatsApp.
                  </p>
                </header>

                <AnimatePresence>
                  {waFeedback && (
                    <motion.div
                      key="wa-feedback-banner"
                      role="status"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: DASH_EASE }}
                      className="rounded-md bg-success-container border border-primary/20 p-3 flex flex-wrap items-center justify-between gap-2 text-on-success-container"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-[18px]"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span className="font-body text-body-sm">{waFeedback}</span>
                      </div>
                      {lastSentWaUrl && (
                        <a
                          href={lastSentWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-label text-label-md text-primary underline shrink-0"
                        >
                          Open in WhatsApp
                        </a>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Select Delegate
                    </span>
                    <select
                      value={activeWaRecipient?.ref || ''}
                      onChange={(e) => {
                        const nextP = participants.find((p) => p.ref === e.target.value);
                        setWaRecipientRef(e.target.value);
                        setWaMessage(buildTemplateMessage(nextP, waTemplate));
                      }}
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      {participants.map((p) => (
                        <option key={p.ref} value={p.ref}>
                          {p.name} ({p.ref})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Secretariat Template
                    </span>
                    <select
                      value={waTemplate}
                      onChange={(e) => {
                        const nextTpl = e.target.value as typeof waTemplate;
                        setWaTemplate(nextTpl);
                        setWaMessage(buildTemplateMessage(activeWaRecipient, nextTpl));
                      }}
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="Clarification Request">Clarification Request</option>
                      <option value="Admission Confirmation">Admission Confirmation</option>
                      <option value="Roundtable Invitation">Roundtable Invitation</option>
                      <option value="Custom Message">Custom Message</option>
                    </select>
                  </label>
                </div>

                {activeWaRecipient && (
                  <div className="rounded-md bg-surface-container-low border border-outline-variant p-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant">
                        Recipient WhatsApp
                      </p>
                      <p className="font-mono text-mono-md text-on-surface tabular-nums mt-1">
                        {activeWaRecipient.whatsapp}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${getStatusBadgeClasses(
                        activeWaRecipient.status
                      )}`}
                    >
                      {activeWaRecipient.status}
                    </span>
                  </div>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-on-surface">Message Body</span>
                  <textarea
                    rows={5}
                    value={resolvedWaMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest p-4 font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                </label>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-outline-variant">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      if (navigator.clipboard && resolvedWaMessage) {
                        navigator.clipboard.writeText(resolvedWaMessage);
                        setWaFeedback('Message text copied to clipboard.');
                        setTimeout(() => setWaFeedback(null), 3000);
                      }
                    }}
                    className="inline-flex items-center justify-center gap-1 px-4 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low min-h-[44px] font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      content_copy
                    </span>
                    <span>Copy Message</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={handleSendWhatsApp}
                    className="inline-flex items-center justify-center gap-1 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover min-h-[44px] font-label text-label-lg"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      send
                    </span>
                    <span>Log Outreach &amp; Prepare Link</span>
                  </motion.button>
                </div>
              </section>

              {/* Outreach Log */}
              <aside className="xl:col-span-5 bg-surface-container-lowest rounded-lg border border-outline-variant p-4 sm:p-6 flex flex-col gap-4">
                <header className="pb-3 border-b border-outline-variant flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Recent Outreach Log
                  </h2>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {whatsappLogs.length} sent
                  </span>
                </header>

                <div className="flex flex-col gap-3">
                  {whatsappLogs.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-sm text-on-surface">
                          {entry.recipientName}
                        </span>
                        <span className="font-mono text-label-md text-on-surface-variant tabular-nums">
                          {entry.ref}
                        </span>
                      </div>
                      <p className="font-label text-label-sm text-secondary">
                        {entry.templateTitle} · {entry.sentAt}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">
                        {entry.message}
                      </p>
                    </article>
                  ))}
                </div>
              </aside>
            </motion.div>
          )}

          {/* SETTINGS VIEW */}
          {activeSection === 'settings' && (
            <motion.section
              key="section-settings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: DASH_EASE }}
              className="max-w-3xl bg-surface-container-lowest rounded-lg border border-outline-variant p-4 sm:p-8 flex flex-col gap-6"
            >
              <header className="pb-3 border-b border-outline-variant">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Assembly Registration Settings
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  Configure active assembly details, reference numbering, and Secretariat contact
                  channels. Last updated {formatCurrentAssemblyDate()}.
                </p>
              </header>

              <AnimatePresence>
                {settingsSavedBanner && (
                  <motion.div
                    key="settings-saved-banner"
                    role="status"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: DASH_EASE }}
                    className="rounded-md bg-success-container border border-primary/20 p-3 flex items-center gap-2 text-on-success-container"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-sm">
                      Portal settings saved successfully.
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateSettings(settingsDraft);
                  setSettingsSavedBanner(true);
                  setTimeout(() => setSettingsSavedBanner(false), 3500);
                }}
                className="flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Assembly Title
                    </span>
                    <input
                      type="text"
                      value={settingsDraft.assemblyTitle}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, assemblyTitle: e.target.value }))
                      }
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Venue / Location
                    </span>
                    <input
                      type="text"
                      value={settingsDraft.assemblyLocation}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, assemblyLocation: e.target.value }))
                      }
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Secretariat WhatsApp Number
                    </span>
                    <input
                      type="tel"
                      value={settingsDraft.secretariatWhatsapp}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          secretariatWhatsapp: e.target.value,
                        }))
                      }
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Reference Code Prefix
                    </span>
                    <input
                      type="text"
                      value={settingsDraft.referencePrefix}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, referencePrefix: e.target.value }))
                      }
                      className="w-full rounded border border-outline-variant bg-surface-container-lowest px-4 py-3 font-mono text-mono-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-3 pt-2 border-t border-outline-variant">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        Accept Public Delegate Registrations
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        When paused, the registration form displays a Secretariat pause notice.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settingsDraft.registrationOpen}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          registrationOpen: e.target.checked,
                        }))
                      }
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        Automatic Reference Assignment
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Issue sequential PARLA registration references immediately upon submission.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settingsDraft.autoAcknowledgement}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          autoAcknowledgement: e.target.checked,
                        }))
                      }
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary shrink-0"
                    />
                  </label>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-outline-variant">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      onResetDemoData();
                      setSettingsDraft(DEFAULT_PORTAL_SETTINGS);
                      setSettingsSavedBanner(false);
                    }}
                    className="inline-flex items-center justify-center gap-1 px-4 py-3 rounded bg-surface-container-lowest text-error border border-error/40 hover:bg-error-container/30 min-h-[44px] font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      restart_alt
                    </span>
                    <span>Reset Sample Records</span>
                  </motion.button>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.985 }}
                    className="inline-flex items-center justify-center gap-1 px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary-hover min-h-[44px] font-label text-label-lg"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      save
                    </span>
                    <span>Save Portal Settings</span>
                  </motion.button>
                </div>
              </form>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Responsive Slide-Over Detail Drawer for Mobile & Tablet (<xl) */}
      <AnimatePresence>
        {mobileDrawerOpen && selectedParticipant && (
          <motion.div
            key="detail-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileDrawerOpen(false)}
            className="xl:hidden fixed inset-0 z-50 bg-midnight-slate/50 backdrop-blur-[2px] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Participant details drawer"
          >
            <motion.aside
              key="detail-drawer-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: DASH_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-surface-container-lowest border-l border-outline-variant p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 shadow-xl"
            >
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
                <span className="font-label text-label-sm uppercase tracking-wider text-secondary">
                  Delegate Record
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close participant details"
                  className="w-10 h-10 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              {renderParticipantDetailContent(selectedParticipant)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
