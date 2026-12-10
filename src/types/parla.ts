export type RegistrationStatus = 'Pending' | 'Approved' | 'Clarification';

export type AppView = 'register' | 'confirmation' | 'admin';

export type AdminSection = 'overview' | 'registrations' | 'ministries' | 'communications' | 'settings';

export interface ParticipantRecord {
  ref: string;
  firstName: string;
  lastName: string;
  name: string;
  ministry: string;
  role: string;
  country: string;
  email: string;
  whatsapp: string;
  notes: string;
  date: string;
  submittedAtIso: string;
  status: RegistrationStatus;
  secretariatNote?: string;
}

export interface WhatsAppLogEntry {
  id: string;
  ref: string;
  recipientName: string;
  whatsapp: string;
  templateTitle: string;
  message: string;
  sentAt: string;
}

export interface PortalSettings {
  assemblyTitle: string;
  assemblyLocation: string;
  registrationOpen: boolean;
  secretariatWhatsapp: string;
  secretariatEmail: string;
  referencePrefix: string;
  autoAcknowledgement: boolean;
}

export interface RegistrationDraft {
  firstName: string;
  lastName: string;
  email: string;
  whatsapp: string;
  country: string;
  ministry: string;
  role: string;
  additionalInfo: string;
  privacyAck: boolean;
  termsAck: boolean;
}
