import {
  ParticipantRecord,
  PortalSettings,
  RegistrationStatus,
  WhatsAppLogEntry,
} from '../types/parla';

export const PARLA_CREST_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAzAqCDtx_kt-N-e8dUVkul31cXyvg2Y6Z7p3X9oQc8f4pY_sBkxpcj2cMM_xFj0BpOVjTOyrDCYpzzjsGCt_88sR6JqgIzKEnc_BG7TiI03rpHAoTM6RT9ju7NbgrgKUYzr36ykFNsgfSEhEIvm5Vx1fmzkfFaN_Ygxl1tXtY2fL2_3qTHO4KQmSU-0lCKnsltdpn12kbqoCfspG2oeFNN61h7HwQ5DXsj-tTA_y0vK-nndlPkC926WFo';

export const PARLA_BOTANICAL_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDg-zyf6FKTsNVPQS4CSDC8tqn7UrzztoLuxKPe6N4GrmP2nlWoLjx4pZBKk__aFRONNQmY9FkLM8vUYgkMYX-1XOGZ9RgJLgvtHPNhcYL3Hjr1pXdVcIA0-CSlUDk7mXrlbwm8HtH0WIGCgM89dwGWpj2hhbp5kW6dAZFgXw8pmtZ8dWQq3js1IyjjApDZQWMsmmmFOG43V_CoeIR5Q69qvfIJD8o2wvNKF3onavofCvXWOA5ScoXyARkNAv2xhYg';

export const COUNTRY_OPTIONS: string[] = [
  'Ghana',
  'Nigeria',
  'Kenya',
  'South Africa',
  'Uganda',
  'Tanzania',
  'Rwanda',
  'Ethiopia',
  'Zambia',
  'Zimbabwe',
  'Cameroon',
  "Côte d'Ivoire",
  'Senegal',
  'United Kingdom (Diaspora)',
  'United States (Diaspora)',
  'Canada (Diaspora)',
  'Other',
];

export const INITIAL_PARTICIPANTS: ParticipantRecord[] = [
  {
    ref: 'PARLA-2026-0419',
    firstName: 'Samuel',
    lastName: 'Mensah',
    name: 'Bishop Samuel Mensah',
    ministry: 'Grace Covenant Assembly',
    role: 'Presiding Bishop',
    country: 'Ghana',
    email: 'bishop.mensah@gracecovenant.org',
    whatsapp: '+233 24 812 4901',
    needsAccommodation: true,
    accommodationTier: 'Lodge ($60 USD)',
    needsTransport: true,
    notes: 'Available for the morning ecumenical leadership roundtable.',
    date: '10 Dec 2026',
    submittedAtIso: '2026-12-10T07:30:00Z',
    status: 'Pending',
  },
  {
    ref: 'PARLA-2026-0418',
    firstName: 'Grace',
    lastName: 'Okafor',
    name: 'Rev. Grace Okafor',
    ministry: 'Covenant Renewal Network',
    role: 'Regional Coordinator',
    country: 'Nigeria',
    email: 'grace.okafor@covenantrenewal.org',
    whatsapp: '+234 803 442 9180',
    needsAccommodation: true,
    accommodationTier: 'Hotel ($100–$200 USD)',
    needsTransport: true,
    notes: 'Leading a delegation of 3 women ministry directors.',
    date: '09 Dec 2026',
    submittedAtIso: '2026-12-09T16:15:00Z',
    status: 'Pending',
  },
  {
    ref: 'PARLA-2026-0417',
    firstName: 'Peter',
    lastName: 'Kamau',
    name: 'Archbishop Peter Kamau',
    ministry: 'East Africa Interfaith Council',
    role: 'Council Chair',
    country: 'Kenya',
    email: 'p.kamau@eaic.or.ke',
    whatsapp: '+254 722 391 045',
    needsAccommodation: true,
    accommodationTier: 'Hotel ($100–$200 USD)',
    needsTransport: false,
    notes: 'Requires French-English interpretation headset.',
    date: '09 Dec 2026',
    submittedAtIso: '2026-12-09T11:45:00Z',
    status: 'Approved',
  },
  {
    ref: 'PARLA-2026-0416',
    firstName: 'Miriam',
    lastName: 'Ndlovu',
    name: 'Pastor Miriam Ndlovu',
    ministry: 'Ubuntu Faith & Justice Initiative',
    role: 'Executive Director',
    country: 'South Africa',
    email: 'miriam@ubuntufaith.org.za',
    whatsapp: '+27 82 519 3302',
    needsAccommodation: false,
    needsTransport: true,
    notes: 'Submitted diaspora partnership proposal.',
    date: '08 Dec 2026',
    submittedAtIso: '2026-12-08T14:20:00Z',
    status: 'Approved',
  },
  {
    ref: 'PARLA-2026-0415',
    firstName: 'Ibrahim',
    lastName: 'Diallo',
    name: 'Imam Ibrahim Diallo',
    ministry: 'West African Peace Dialogue',
    role: 'General Secretary',
    country: 'Senegal',
    email: 'i.diallo@wapdialogue.sn',
    whatsapp: '+221 77 634 1290',
    needsAccommodation: true,
    accommodationTier: 'Lodge ($60 USD)',
    needsTransport: true,
    notes: 'Awaiting confirmation of ministry letter.',
    date: '07 Dec 2026',
    submittedAtIso: '2026-12-07T09:50:00Z',
    status: 'Clarification',
  },
];

export const INITIAL_WHATSAPP_LOGS: WhatsAppLogEntry[] = [
  {
    id: 'wa-101',
    ref: 'PARLA-2026-0415',
    recipientName: 'Imam Ibrahim Diallo',
    whatsapp: '+221 77 634 1290',
    templateTitle: 'Clarification Request',
    message:
      'Peace and greetings from the PARLA International Secretariat. Regarding registration PARLA-2026-0415, kindly reply with an official endorsement letter from West African Peace Dialogue to complete verification.',
    sentAt: '08 Dec 2026 · 14:10',
  },
  {
    id: 'wa-102',
    ref: 'PARLA-2026-0417',
    recipientName: 'Archbishop Peter Kamau',
    whatsapp: '+254 722 391 045',
    templateTitle: 'Admission Confirmation',
    message:
      'Greetings Archbishop Peter Kamau. Your delegate accreditation (PARLA-2026-0417) for the Pan-African Religious Leaders Assembly has been approved. Interpretation headset request noted.',
    sentAt: '09 Dec 2026 · 17:05',
  },
];

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  assemblyTitle: 'PARLA International Assembly 2026',
  assemblyLocation: 'Accra International Conference Centre, Ghana',
  registrationOpen: true,
  secretariatWhatsapp: '+233 30 274 8810',
  secretariatEmail: 'secretariat@parla-international.org',
  referencePrefix: 'PARLA-2026',
  autoAcknowledgement: true,
};

// Baseline historical archive counts before the 5 detailed records shown in the dashboard
// so initial KPI stats match the design (418 total, 64 pending, 329 approved, 25 recent)
// and dynamically adjust when new delegates register or statuses change.
export const ARCHIVE_BASELINE = {
  totalBase: 413,
  pendingBase: 62,
  approvedBase: 327,
  recentBase: 20,
  countriesBase: 25,
};

const STORAGE_KEYS = {
  PARTICIPANTS: 'parla_participants_v1',
  WHATSAPP_LOGS: 'parla_whatsapp_logs_v1',
  SETTINGS: 'parla_settings_v1',
};

export function loadParticipants(): ParticipantRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PARTICIPANTS);
    if (!raw) return INITIAL_PARTICIPANTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PARTICIPANTS;
  } catch {
    return INITIAL_PARTICIPANTS;
  }
}

export function saveParticipants(records: ParticipantRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PARTICIPANTS, JSON.stringify(records));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadWhatsAppLogs(): WhatsAppLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WHATSAPP_LOGS);
    if (!raw) return INITIAL_WHATSAPP_LOGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_WHATSAPP_LOGS;
  } catch {
    return INITIAL_WHATSAPP_LOGS;
  }
}

export function saveWhatsAppLogs(logs: WhatsAppLogEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WHATSAPP_LOGS, JSON.stringify(logs));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadPortalSettings(): PortalSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_PORTAL_SETTINGS;
    return { ...DEFAULT_PORTAL_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PORTAL_SETTINGS;
  }
}

export function savePortalSettings(settings: PortalSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function generateNextReference(
  existing: ParticipantRecord[],
  prefix: string = 'PARLA-2026'
): string {
  let maxSeq = 419;
  for (const item of existing) {
    const parts = item.ref.split('-');
    const num = Number.parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(num) && num > maxSeq) {
      maxSeq = num;
    }
  }
  const nextNum = String(maxSeq + 1).padStart(4, '0');
  return `${prefix}-${nextNum}`;
}

export function formatCurrentAssemblyDate(): string {
  const now = new Date();
  return now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getStatusBadgeClasses(status: RegistrationStatus): string {
  if (status === 'Approved') {
    return 'bg-success-container text-on-success-container';
  }
  if (status === 'Clarification') {
    return 'bg-error-container text-on-error-container';
  }
  return 'bg-warning-container text-on-warning-container';
}
