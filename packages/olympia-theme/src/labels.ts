export interface OlympiaLabels {
  searchTrigger: string;
  searchTriggerAria: string;
  searchPlaceholder: string;
  searchNavigateHint: string;
  searchOpenHint: string;
  searchEmpty: string;
  searchFullTextGroup: string;
  tocTitle: string;
  previousPage: string;
  nextPage: string;
  editPage: string;
  lastUpdated: string;
  toggleColorScheme: string;
  openNavMenu: string;
  closeNavMenu: string;
  navigationDrawerSuffix: string;
}

export const DEFAULT_LABELS: OlympiaLabels = {
  searchTrigger: 'Search',
  searchTriggerAria: 'Search documentation (Command or Control + K)',
  searchPlaceholder: 'Search documentation...',
  searchNavigateHint: 'to navigate',
  searchOpenHint: 'to open',
  searchEmpty: 'No matching documentation found.',
  searchFullTextGroup: 'Full-Text Match',
  tocTitle: 'On this page',
  previousPage: 'Previous',
  nextPage: 'Next',
  editPage: 'Edit this page',
  lastUpdated: 'Last updated',
  toggleColorScheme: 'Toggle color scheme',
  openNavMenu: 'Open navigation menu',
  closeNavMenu: 'Close navigation menu',
  navigationDrawerSuffix: 'Navigation',
};

export function resolveLabels(overrides?: Partial<OlympiaLabels>): OlympiaLabels {
  return overrides ? { ...DEFAULT_LABELS, ...overrides } : DEFAULT_LABELS;
}
