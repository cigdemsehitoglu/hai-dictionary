export function isShortcutHelpKey(event) {
  if (event.defaultPrevented || event.isComposing) return false;
  if (event.key === '?' && !event.metaKey && !event.ctrlKey && !event.altKey) return true;
  return (
    (event.metaKey || event.ctrlKey) &&
    (event.key === '/' || event.code === 'Slash') &&
    !event.altKey
  );
}

export const SHORTCUT_GROUPS = [
  {
    title: 'Navigation',
    items: [
      { label: 'Dictionary', mac: '⌘1', other: 'Ctrl+1' },
      { label: 'Reader', mac: '⌘2', other: 'Ctrl+2' },
      { label: 'Flashcards', mac: '⌘3', other: 'Ctrl+3' },
      { label: 'History', mac: '⌘4', other: 'Ctrl+4' },
      { label: 'Back', mac: '⌘[', other: 'Alt+Left' },
      { label: 'Forward', mac: '⌘]', other: 'Alt+Right' },
    ],
  },
  {
    title: 'Search and files',
    items: [
      { label: 'Search', mac: '⌘F', other: 'Ctrl+F' },
      { label: 'Find a character', mac: '⇧⌘F', other: 'Ctrl+Shift+F' },
      { label: 'Open document', mac: '⌘O', other: 'Ctrl+O' },
    ],
  },
  {
    title: 'Word actions',
    items: [
      { label: 'Save card', mac: '⌘D', other: 'Ctrl+D' },
      { label: 'Save sentence', mac: '⇧⌘D', other: 'Ctrl+Shift+D' },
      { label: 'Mark as known', mac: '⌘K', other: 'Ctrl+K' },
      { label: 'Listen', mac: '⇧⌘P', other: 'Ctrl+Shift+P' },
      { label: 'Copy entry', mac: '⇧⌘C', other: 'Ctrl+Shift+C' },
    ],
  },
  {
    title: 'View and settings',
    items: [
      { label: 'Settings', mac: '⌘,', other: 'Ctrl+,' },
      { label: 'Zoom in', mac: '⌘+', other: 'Ctrl++' },
      { label: 'Zoom out', mac: '⌘-', other: 'Ctrl+-' },
      { label: 'Reset zoom', mac: '⌘0', other: 'Ctrl+0' },
    ],
  },
  {
    title: 'Reader',
    items: [
      { label: 'Move between words', mac: '← / →', other: 'Left / Right' },
      { label: 'Extend selection', mac: '⇧← / ⇧→', other: 'Shift+Left / Shift+Right' },
    ],
  },
];
