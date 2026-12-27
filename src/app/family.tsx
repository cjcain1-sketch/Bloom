import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog, Dialog, NoticeDialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { Space } from '@/constants/theme';
import { useTheme } from '@/context/settings';
import { usePersistentState } from '@/hooks/use-persistent-state';
import {
  CONTACTS_STORAGE_KEY,
  createId,
  getInitials,
  migrateLegacyContacts,
  parseContacts,
  toDialNumber,
  type Contact,
} from '@/lib/contacts';

type Draft = Omit<Contact, 'id'>;
type FormErrors = { name?: string; phoneNumber?: string };

const emptyDraft: Draft = { name: '', relationship: '', phoneNumber: '' };

function ContactCard({
  contact,
  onCall,
  onEdit,
}: {
  contact: Contact;
  onCall: () => void;
  onEdit: () => void;
}) {
  const theme = useTheme();

  return (
    <Card>
      <View style={styles.identity}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.avatar, { backgroundColor: theme.iconBackground, borderColor: theme.primaryBorder }]}>
          <AppText variant="heading">{getInitials(contact.name)}</AppText>
        </View>
        <View style={styles.identityText}>
          <AppText variant="heading">{contact.name}</AppText>
          {contact.relationship ? <AppText color="textSecondary">{contact.relationship}</AppText> : null}
        </View>
      </View>

      <Button
        label={`Call ${contact.name}`}
        icon="call"
        hint={`Starts a phone call to ${contact.name}.`}
        onPress={onCall}
      />
      <Button
        label="Edit"
        accessibilityLabel={`Edit ${contact.name}`}
        icon="edit"
        variant="secondary"
        size="medium"
        onPress={onEdit}
      />
    </Card>
  );
}

export default function FamilyScreen() {
  const {
    value: contacts,
    setValue: setContacts,
    loaded,
    saveError,
  } = usePersistentState<Contact[]>(CONTACTS_STORAGE_KEY, [], {
    parse: parseContacts,
    migrate: migrateLegacyContacts,
  });

  // 'new' while adding, a contact's id while editing, null when the form is closed.
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleting, setDeleting] = useState<Contact | null>(null);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  const sortedContacts = [...contacts].sort((a, b) => a.name.localeCompare(b.name));

  const openAdd = () => {
    setDraft(emptyDraft);
    setErrors({});
    setEditing('new');
  };

  const openEdit = (contact: Contact) => {
    setDraft({ name: contact.name, relationship: contact.relationship, phoneNumber: contact.phoneNumber });
    setErrors({});
    setEditing(contact.id);
  };

  const closeForm = () => setEditing(null);

  const updateDraft = (key: keyof Draft, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key !== 'relationship') setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSave = () => {
    const name = draft.name.trim();
    const relationship = draft.relationship.trim();
    const phoneNumber = draft.phoneNumber.trim();
    const nextErrors: FormErrors = {};

    if (!name) nextErrors.name = 'Please enter a name.';
    if (!phoneNumber) {
      nextErrors.phoneNumber = 'Please enter a phone number.';
    } else if (toDialNumber(phoneNumber).replace(/\D/g, '').length < 3) {
      nextErrors.phoneNumber = 'That phone number looks too short.';
    }

    if (nextErrors.name || nextErrors.phoneNumber) {
      setErrors(nextErrors);
      return;
    }

    if (editing === 'new') {
      setContacts((current) => [...current, { id: createId(), name, relationship, phoneNumber }]);
    } else {
      setContacts((current) =>
        current.map((contact) => (contact.id === editing ? { ...contact, name, relationship, phoneNumber } : contact)),
      );
    }

    closeForm();
  };

  const handleCall = (contact: Contact) => {
    Linking.openURL(`tel:${toDialNumber(contact.phoneNumber)}`).catch(() => {
      setNotice({
        title: 'Could not start the call',
        message: 'The phone could not be opened. Please try again.',
      });
    });
  };

  const askToDelete = () => {
    const contact = contacts.find((item) => item.id === editing);
    if (!contact) return;
    // Close the form first: two pop-ups cannot be open at the same time.
    setEditing(null);
    setDeleting(contact);
  };

  const confirmDelete = () => {
    if (deleting) {
      setContacts((current) => current.filter((contact) => contact.id !== deleting.id));
    }
    setDeleting(null);
  };

  return (
    <Screen title="Call Family" subtitle="Tap Call to phone someone." icon="family">
      {saveError ? (
        <AppText color="dangerText" accessibilityLiveRegion="polite">
          Bloom could not save your changes. Please try again.
        </AppText>
      ) : null}

      {loaded && sortedContacts.length === 0 ? (
        <EmptyState
          title="No one added yet"
          message="Add a family member or friend, and you can call them with one tap."
        />
      ) : null}

      {sortedContacts.map((contact, index) => (
        <StaggeredCard key={contact.id} delay={index * 70}>
          <ContactCard contact={contact} onCall={() => handleCall(contact)} onEdit={() => openEdit(contact)} />
        </StaggeredCard>
      ))}

      <Button
        label="Add Someone"
        icon="add"
        variant={sortedContacts.length === 0 ? 'primary' : 'secondary'}
        hint="Opens a form to add a new person."
        onPress={openAdd}
      />

      <Dialog
        visible={editing !== null}
        title={editing === 'new' ? 'Add Someone' : 'Edit Contact'}
        onRequestClose={closeForm}>
        <Field
          label="Name"
          value={draft.name}
          onChangeText={(text) => updateDraft('name', text)}
          placeholder="Sarah Smith"
          error={errors.name}
          autoCapitalize="words"
        />
        <Field
          label="Who are they to you?"
          value={draft.relationship}
          onChangeText={(text) => updateDraft('relationship', text)}
          placeholder="Daughter"
          helper="For example: Son, Sister, Friend."
          autoCapitalize="words"
        />
        <Field
          label="Phone number"
          value={draft.phoneNumber}
          onChangeText={(text) => updateDraft('phoneNumber', text)}
          placeholder="555 123 4567"
          error={errors.phoneNumber}
          keyboardType="phone-pad"
        />
        <Button label="Save" icon="check" onPress={handleSave} />
        <Button label="Cancel" variant="secondary" onPress={closeForm} />
        {editing !== 'new' ? (
          <Button label="Delete This Contact" variant="dangerOutline" icon="trash" onPress={askToDelete} />
        ) : null}
      </Dialog>

      <ConfirmDialog
        visible={deleting !== null}
        title="Delete this contact?"
        message={`${deleting?.name ?? 'This person'} will be removed from your list. You can add them again later.`}
        confirmLabel="Yes, Delete"
        cancelLabel="No, Keep Them"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />

      <NoticeDialog
        visible={notice !== null}
        title={notice?.title ?? ''}
        message={notice?.message ?? ''}
        onClose={() => setNotice(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityText: {
    flex: 1,
  },
});
