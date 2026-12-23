import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { ContentWidth, Radius, Space } from '@/constants/theme';
import { useTheme } from '@/context/settings';

import { AppText } from './app-text';
import { Button } from './button';

type DialogProps = PropsWithChildren<{
  visible: boolean;
  title: string;
  /** Called by the phone's own back gesture or button. */
  onRequestClose: () => void;
}>;

/**
 * A centred panel over a dimmed screen. Used for forms and confirmations so they all
 * look and behave the same. Content scrolls, and the panel moves up out of the keyboard's way.
 */
export function Dialog({ visible, title, onRequestClose, children }: DialogProps) {
  const theme = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onRequestClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}>
        <View
          accessibilityViewIsModal
          style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <ScrollView
            contentContainerStyle={styles.panelContent}
            keyboardShouldPersistTaps="handled"
            bounces={false}>
            <AppText variant="heading" accessibilityRole="header">
              {title}
            </AppText>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  /** What the risky button says, e.g. "Delete". */
  confirmLabel: string;
  /** What the safe button says. Defaults to "Keep it". */
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Asks before anything is deleted. The safe choice is the big filled button at the top;
 * the risky one sits below it, outlined in red, so it is hard to tap by accident.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Keep it',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog visible={visible} title={title} onRequestClose={onCancel}>
      <AppText>{message}</AppText>
      <Button label={cancelLabel} onPress={onCancel} />
      <Button label={confirmLabel} variant="dangerOutline" onPress={onConfirm} />
    </Dialog>
  );
}

type NoticeDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
};

/**
 * Tells the person something went wrong, in plain words, with a single OK button.
 * Used instead of Alert.alert, which does nothing on the web.
 */
export function NoticeDialog({ visible, title, message, onClose }: NoticeDialogProps) {
  return (
    <Dialog visible={visible} title={title} onRequestClose={onClose}>
      <AppText>{message}</AppText>
      <Button label="OK" onPress={onClose} />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    padding: Space.lg,
  },
  panel: {
    width: '100%',
    maxWidth: ContentWidth,
    maxHeight: '100%',
    borderRadius: Radius.lg,
    borderWidth: 2,
  },
  panelContent: {
    padding: Space.lg,
    gap: Space.md,
  },
});
