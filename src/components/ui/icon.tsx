import { SymbolView, type SymbolViewProps } from 'expo-symbols';

/**
 * Every icon in the app, in one place. One consistent icon set (SF Symbols on iPhone,
 * Material Symbols on Android and web) replaces the emoji that were used before.
 */
export const Icons = {
  leaf: { ios: 'leaf.fill', android: 'eco', web: 'eco' },
  call: { ios: 'phone.fill', android: 'call', web: 'call' },
  calendar: { ios: 'calendar', android: 'event', web: 'event' },
  heart: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
  settings: { ios: 'gearshape.fill', android: 'settings', web: 'settings' },
  emergency: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  remove: { ios: 'minus', android: 'remove', web: 'remove' },
  bell: { ios: 'bell.fill', android: 'notifications', web: 'notifications' },
  undo: { ios: 'arrow.uturn.backward', android: 'undo', web: 'undo' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  trash: { ios: 'trash.fill', android: 'delete', web: 'delete' },
  medication: { ios: 'pills.fill', android: 'medication', web: 'medication' },
  walk: { ios: 'figure.walk', android: 'directions_walk', web: 'directions_walk' },
  water: { ios: 'drop.fill', android: 'water_drop', web: 'water_drop' },
  family: { ios: 'person.2.fill', android: 'groups', web: 'groups' },
  note: { ios: 'note.text', android: 'edit_note', web: 'edit_note' },
  text: { ios: 'textformat.size', android: 'text_fields', web: 'text_fields' },
  appearance: { ios: 'circle.lefthalf.filled', android: 'contrast', web: 'contrast' },
  info: { ios: 'info.circle.fill', android: 'info', web: 'info' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof Icons;

type IconProps = {
  name: IconName;
  size?: number;
  color: string;
};

export function Icon({ name, size = 28, color }: IconProps) {
  return (
    <SymbolView
      name={Icons[name]}
      size={size}
      tintColor={color}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
