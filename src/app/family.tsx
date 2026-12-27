import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog, Dialog, NoticeDialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { OptionGroup } from '@/components/ui/option-group';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { Space } from '@/constants/theme';
import { useCall } from '@/context/calls';
import { useContacts } from '@/hooks/use-contacts';
import {
  createId,
  toDialNumber,
  type Contact,
} from '@/lib/contacts';
import { deleteContactPhoto, photosSupported, pickContactPhoto } from '@/lib/contact-photos';

type Draft = Omit<Contact, 'id'>;
type FormErrors = { name?: string; phoneNumber?: string };

const emptyDraft: Draft = { name: '', relationship: '', phoneNumber: '', emergency: false };

type YesNo = 'yes' | 'no';
const yesNoOptions = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
] as const;

function ContactCard({
  contact,
  onCall,
  onEdit,
}: {
  contact: Contact;
  onCall: () => void;
  onEdit: () => void;
}) {
  return (
    <Card>
      <View style={styles.identity}>
        <Avatar name={contact.name} photo={contact.photo} />
        <View style={styles.identityText}>
          <AppText variant="heading">{contact.name}</AppText>
          {contact.relationship ? <AppText color="textSecondary">{contact.relationship}</AppText> : null}
          {contact.emergency ? (
            <AppText variant="label" color="dangerText">
              Emergency contact
            </AppText>
          ) : null}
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
  } = useContacts();

  // 'new' while adding, a contact's id while editing, null when the form is closed.
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleting, setDeleting] = useState<Contact | null>(null);
  const placeCall = useCall();
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);
  // The photo the contact had when the form opened, so we know which files to tidy up afterwards.
  const [originalPhoto, setOriginalPhoto] = useState<string | undefined>(undefined);

  const sortedContacts = [...contacts].sort((a, b) => a.name.localeCompare(b.name));

  const openAdd = () => {
    setDraft(emptyDraft);
    setOriginalPhoto(undefined);
    setErrors({});
    setEditing('new');
  };

  const openEdit = (contact: Contact) => {
    setDraft({
      name: contact.name,
      relationship: contact.relationship,
      phoneNumber: contact.phoneNumber,
      photo: contact.photo,
      emergency: contact.emergency,
    });
    setOriginalPhoto(contact.photo);
    setErrors({});
    setEditing(contact.id);
  };

  /** A photo picked in this form but not saved yet is only a stray file, so remove it. */
  const discardUnsavedPhoto = () => {
    if (draft.photo && draft.photo !== originalPhoto) deleteContactPhoto(draft.photo);
  };

  const closeForm = () => {
    discardUnsavedPhoto();
    setEditing(null);
  };

  const choosePhoto = async () => {
    try {
      const name = await pickContactPhoto();
      if (!name) return;
      discardUnsavedPhoto();
      setDraft((current) => ({ ...current, photo: name }));
    } catch (error) {
      console.warn('Could not choose a photo:', error);
      setNotice({
        title: 'Could not add the photo',
        message: 'Bloom could not use that picture. Please try another one.',
      });
    }
  };

  const removePhoto = () => {
    discardUnsavedPhoto();
    setDraft((current) => ({ ...current, photo: undefined }));
  };

  const updateDraft = (key: 'name' | 'relationship' | 'phoneNumber', value: string) => {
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

    const { photo, emergency } = draft;
    const details = { name, relationship, phoneNumber, emergency, ...(photo ? { photo } : {}) };

    if (editing === 'new') {
      setContacts((current) => [...current, { id: createId(), ...details }]);
    } else {
      setContacts((current) =>
        current.map((contact) => {
          if (contact.id !== editing) return contact;
          // Spread first, so a removed photo really is removed.
          const { photo: _old, ...rest } = contact;
          return { ...rest, ...details };
        }),
      );
    }

    // The old photo is only deleted now that the change is saved.
    if (originalPhoto && originalPhoto !== photo) deleteContactPhoto(originalPhoto);
    setEditing(null);
  };

  const handleCall = (contact: Contact) => {
    placeCall(contact.phoneNumber, contact.name, () =>
      setNotice({
        title: 'Could not start the call',
        message: 'The phone could not be opened. Please try again.',
      }),
    );
  };

  const askToDelete = () => {
    const contact = contacts.find((item) => item.id === editing);
    if (!contact) return;
    // Close the form first: two pop-ups cannot be open at the same time.
    closeForm();
    setDeleting(contact);
  };

  const confirmDelete = () => {
    if (deleting) {
      setContacts((current) => current.filter((contact) => contact.id !== deleting.id));
      deleteContactPhoto(deleting.photo);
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
        {photosSupported ? (
          <View style={styles.photoRow}>
            <Avatar name={draft.name || '?'} photo={draft.photo} size={96} />
            <View style={styles.photoButtons}>
              <Button
                label={draft.photo ? 'Change Photo' : 'Add a Photo'}
                icon="add"
                variant="secondary"
                size="medium"
                hint="Opens your photos so you can choose a picture of this person."
                onPress={choosePhoto}
              />
              {draft.photo ? (
                <Button label="Remove Photo" variant="secondary" size="medium" onPress={removePhoto} />
              ) : null}
            </View>
          </View>
        ) : null}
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
        <AppText variant="label">Call this person in an emergency?</AppText>
        <OptionGroup<YesNo>
          label="Call this person in an emergency"
          options={yesNoOptions}
          value={draft.emergency ? 'yes' : 'no'}
          onChange={(value) => setDraft((current) => ({ ...current, emergency: value === 'yes' }))}
          horizontal
        />
        <AppText color="textSecondary">They will be shown on the Emergency screen.</AppText>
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
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  photoButtons: {
    flex: 1,
    gap: Space.sm,
  },
  identityText: {
    flex: 1,
  },
});
