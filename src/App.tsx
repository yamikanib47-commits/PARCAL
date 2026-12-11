/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { InfoModal, ModalTopic } from './components/InfoModal';
import { RegistrationConfirmation } from './components/RegistrationConfirmation';
import { RegistrationFlow } from './components/RegistrationFlow';
import { SecretariatDashboard } from './components/SecretariatDashboard';
import {
  DEFAULT_PORTAL_SETTINGS,
  formatCurrentAssemblyDate,
  generateNextReference,
  INITIAL_PARTICIPANTS,
  INITIAL_WHATSAPP_LOGS,
  loadParticipants,
  loadPortalSettings,
  loadWhatsAppLogs,
  saveParticipants,
  savePortalSettings,
  saveWhatsAppLogs,
} from './data/parlaStore';
import {
  AppView,
  ParticipantRecord,
  PortalSettings,
  RegistrationDraft,
  RegistrationStatus,
  WhatsAppLogEntry,
} from './types/parla';

const VIEW_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function App() {
  const [view, setView] = useState<AppView>('register');
  const [participants, setParticipants] = useState<ParticipantRecord[]>(() =>
    loadParticipants()
  );
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLogEntry[]>(() =>
    loadWhatsAppLogs()
  );
  const [settings, setSettings] = useState<PortalSettings>(() =>
    loadPortalSettings()
  );
  const [latestSubmission, setLatestSubmission] = useState<ParticipantRecord | null>(
    null
  );
  const [modalTopic, setModalTopic] = useState<ModalTopic>(null);

  useEffect(() => {
    saveParticipants(participants);
  }, [participants]);

  useEffect(() => {
    saveWhatsAppLogs(whatsappLogs);
  }, [whatsappLogs]);

  useEffect(() => {
    savePortalSettings(settings);
  }, [settings]);

  const handleSubmitRegistration = (draft: RegistrationDraft) => {
    const newRef = generateNextReference(participants, settings.referencePrefix);
    const fullName = `${draft.firstName.trim()} ${draft.lastName.trim()}`;
    const needsAcc = draft.needsAccommodation === 'yes';
    const newRecord: ParticipantRecord = {
      ref: newRef,
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      name: fullName,
      ministry: draft.ministry.trim(),
      role: draft.role.trim(),
      country: draft.country,
      email: draft.email.trim(),
      whatsapp: draft.whatsapp.trim(),
      needsAccommodation: needsAcc,
      accommodationTier:
        needsAcc && draft.accommodationTier ? draft.accommodationTier : undefined,
      needsTransport: draft.needsTransport === 'yes',
      notes: draft.additionalInfo.trim() || 'None provided',
      date: formatCurrentAssemblyDate(),
      submittedAtIso: new Date().toISOString(),
      status: 'Pending',
    };

    setParticipants((prev) => [newRecord, ...prev]);
    setLatestSubmission(newRecord);
    setView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateStatus = (ref: string, status: RegistrationStatus) => {
    setParticipants((prev) =>
      prev.map((p) => (p.ref === ref ? { ...p, status } : p))
    );
  };

  const handleUpdateSecretariatNote = (ref: string, note: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.ref === ref ? { ...p, secretariatNote: note } : p))
    );
  };

  const handleAddWhatsAppLog = (entry: Omit<WhatsAppLogEntry, 'id' | 'sentAt'>) => {
    const now = new Date();
    const sentAt = `${formatCurrentAssemblyDate()} · ${now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const nextEntry: WhatsAppLogEntry = {
      ...entry,
      id: `wa-${Date.now()}`,
      sentAt,
    };
    setWhatsappLogs((prev) => [nextEntry, ...prev]);
  };

  const handleResetDemoData = () => {
    setParticipants(INITIAL_PARTICIPANTS);
    setWhatsappLogs(INITIAL_WHATSAPP_LOGS);
    setSettings(DEFAULT_PORTAL_SETTINGS);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full overflow-x-hidden">
        <AnimatePresence mode="wait">
          {view === 'register' && (
            <motion.div
              key="view-register"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: VIEW_EASE }}
            >
              <RegistrationFlow
                settings={settings}
                onSubmitRegistration={handleSubmitRegistration}
                onOpenModal={setModalTopic}
                onOpenAdminPortal={() => {
                  setView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </motion.div>
          )}

          {view === 'confirmation' && latestSubmission && (
            <motion.div
              key="view-confirmation"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: VIEW_EASE }}
            >
              <RegistrationConfirmation
                record={latestSubmission}
                settings={settings}
                onRegisterAnother={() => {
                  setView('register');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onViewInSecretariat={() => {
                  setView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div
              key="view-admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: VIEW_EASE }}
            >
              <SecretariatDashboard
                participants={participants}
                whatsappLogs={whatsappLogs}
                settings={settings}
                initialSelectedRef={latestSubmission?.ref}
                onUpdateStatus={handleUpdateStatus}
                onUpdateSecretariatNote={handleUpdateSecretariatNote}
                onAddWhatsAppLog={handleAddWhatsAppLog}
                onUpdateSettings={setSettings}
                onResetDemoData={handleResetDemoData}
                onSwitchToRegistration={() => {
                  setView('register');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <InfoModal
          topic={modalTopic}
          secretariatWhatsapp={settings.secretariatWhatsapp}
          secretariatEmail={settings.secretariatEmail}
          onClose={() => setModalTopic(null)}
        />
      </div>
    </MotionConfig>
  );
}
