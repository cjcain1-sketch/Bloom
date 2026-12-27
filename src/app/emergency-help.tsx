import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, NoticeDialog } from '@/components/ui/dialog';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { Space } from '@/constants/theme';
import { useTheme } from '@/context/settings';
import { useMedicalProfile } from '@/hooks/use-medical-profile';
import { useContacts } from '@/hooks/use-contacts';
import { emergencyContacts, toDialNumber } from '@/lib/contacts';
import { EMERGENCY_NUMBER } from '@/lib/emergency';
import { filledMedicalRows } from '@/lib/medical';

/**
 * The Family and Medical screens open on top of this one, so when the person comes Back, what
 * was saved there may be newer than what this screen read. Starting the content afresh each
 * time the screen comes back into view makes sure it always shows what is really saved.
 */
export default function EmergencyHelpScreen() {
  const [visit, setVisit] = useState(0);
  const firstFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      setVisit((count) => count + 1);
    }, []),
  );

  return <EmergencyContent key={visit} />;
}

function EmergencyContent() {
  const theme = useTheme();
  const { value: contacts, loaded: contactsLoaded } = useContacts();
  const { value: profile, loaded: profileLoaded, loadError } = useMedicalProfile();

  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  const people = emergencyContacts(contacts);
  const medicalRows = filledMedicalRows(profile);

  const startCall = (number: string, who: string) => {
    Linking.openURL(`tel:${toDialNumber(number)}`).catch(() => {
      setNotice({
        title: 'Could not start the call',
        message: `Please dial ${who === 'emergency services' ? EMERGENCY_NUMBER : number} on your phone's keypad.`,
      });
    });
  };

  const callEmergency = () => {
    setConfirming(false);
    startCall(EMERGENCY_NUMBER, 'emergency services');
  };

  return (
    <Screen title="Emergency Help" subtitle="Get help quickly and safely." icon="emergency">
      <StaggeredCard>
        <Card style={{ borderColor: theme.dangerBorder }}>
          <AppText variant="heading">In danger, or very sick or hurt?</AppText>
          <Button
            label={`Call ${EMERGENCY_NUMBER}`}
            icon="call"
            variant="danger"
            size="xlarge"
            hint="Asks you to confirm, then calls emergency services."
            onPress={() => setConfirming(true)}
          />
        </Card>
      </StaggeredCard>

      <StaggeredCard delay={70}>
        <Card>
          <AppText variant="heading">Call someone you know</AppText>
          {contactsLoaded && people.length === 0 ? (
            <>
              <AppText color="textSecondary">
                No one is chosen yet. Choose the people who should be called in an emergency.
              </AppText>
              <Button
                label="Choose Who to Call"
                icon="family"
                variant="secondary"
                hint="Opens your family list. Edit a person to make them an emergency contact."
                onPress={() => router.push('/family')}
              />
            </>
          ) : null}
          {people.map((person) => (
            <View key={person.id} style={styles.person}>
              <View style={styles.identity}>
                <Avatar name={person.name} photo={person.photo} />
                <View style={styles.identityText}>
                  <AppText variant="heading">{person.name}</AppText>
                  {person.relationship ? <AppText color="textSecondary">{person.relationship}</AppText> : null}
                </View>
              </View>
              <Button
                label={`Call ${person.name}`}
                icon="call"
                hint={`Starts a phone call to ${person.name}.`}
                onPress={() => startCall(person.phoneNumber, person.name)}
              />
            </View>
          ))}
        </Card>
      </StaggeredCard>

      <StaggeredCard delay={140}>
        <Card>
          <AppText variant="heading">Show this to a helper</AppText>
          {loadError ? (
            <AppText color="dangerText">Bloom could not open your medical information.</AppText>
          ) : null}
          {profileLoaded && !loadError && medicalRows.length === 0 ? (
            <>
              <AppText color="textSecondary">
                No medical information has been added yet. Allergies and medications can help a helper
                keep you safe.
              </AppText>
              <Button
                label="Add Medical Information"
                icon="heart"
                variant="secondary"
                onPress={() => router.push('/medical-information')}
              />
            </>
          ) : null}
          {medicalRows.map((row) => (
            <View
              key={row.key}
              style={styles.row}
              accessible
              accessibilityLabel={`${row.label}: ${row.value}`}>
              <AppText variant="label" color="textSecondary">
                {row.label}
              </AppText>
              <AppText>{row.value}</AppText>
            </View>
          ))}
          {medicalRows.length > 0 ? (
            <Button
              label="Update Medical Information"
              icon="edit"
              variant="secondary"
              size="medium"
              onPress={() => router.push('/medical-information')}
            />
          ) : null}
        </Card>
      </StaggeredCard>

      <Dialog visible={confirming} title={`Call ${EMERGENCY_NUMBER}?`} onRequestClose={() => setConfirming(false)}>
        <AppText>This will call emergency services right now.</AppText>
        <Button label={`Yes, Call ${EMERGENCY_NUMBER}`} icon="call" variant="danger" size="xlarge" onPress={callEmergency} />
        <Button label="No, Go Back" variant="secondary" onPress={() => setConfirming(false)} />
      </Dialog>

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
  person: {
    gap: Space.md,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  identityText: {
    flex: 1,
  },
  row: {
    gap: Space.xs,
  },
});
