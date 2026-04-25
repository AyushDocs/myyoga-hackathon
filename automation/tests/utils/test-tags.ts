import { test as base, expect } from '@playwright/test';

export const test = base.extend<{
  testTags: Record<string, boolean>;
}>({
  testTags: async ({}, use) => {
    await use({
      '@slow': process.env.TEST_SLOW === 'true',
      '@flaky': process.env.FLAKY_TESTS === 'true',
      '@security': process.env.RUN_SECURITY_TESTS === 'true',
      '@visual': process.env.RUN_VISUAL_TESTS === 'true',
    });
  },
});

export const testTagGroups = {
  api: ['@api', '@integration'],
  e2e: ['@e2e', '@ui'],
  contract: ['@contract', '@api'],
  security: ['@security'],
  visual: ['@visual', '@regression'],
  performance: ['@performance', '@slow'],
  smoke: ['@smoke'],
  critical: ['@critical'],
} as const;

type TagKey = keyof typeof testTagGroups;
type TagValue = (typeof testTagGroups)[TagKey];

export function hasAnyTag(tags: string[], required: TagValue): boolean {
  return required.some(tag => tags.includes(tag));
}

export function hasAllTags(tags: string[], required: TagValue): boolean {
  return required.every(tag => tags.includes(tag));
}

export function filterByTags<T extends { tags?: string[] }>(
  items: T[],
  include: TagValue,
  exclude?: TagValue
): T[] {
  let filtered = items;

  if (include) {
    filtered = filtered.filter(item => hasAnyTag(item.tags || [], include));
  }

  if (exclude) {
    filtered = filtered.filter(item => !hasAnyTag(item.tags || [], exclude));
  }

  return filtered;
}

export const TagFilter = {
  onlyApi: () => base.use({ tags: ['@api'] }),
  onlyE2e: () => base.use({ tags: ['@e2e'] }),
  onlyContract: () => base.use({ tags: ['@contract'] }),
  excludeSlow: () => base.use({ tags: ['@skip-slow'] }),
  onlyCritical: () => base.use({ tags: ['@critical'] }),
  excludeFlaky: () => base.use({ tags: ['@skip-flaky'] }),
};

export { expect } from '@playwright/test';

export const TestPriority = {
  P0_CRITICAL: ['@smoke', '@login', '@booking'],
  P1_HIGH: ['@critical', '@search', '@payment'],
  P2_MEDIUM: ['@api', '@e2e'],
  P3_LOW: ['@visual', '@performance'],
};

export function getTestPriority(tags: string[]): number {
  for (const [priority, priorityTags] of Object.entries(TestPriority)) {
    if (tags.some(t => priorityTags.includes(t))) {
      return parseInt(priority.split('_')[0].replace('P', ''));
    }
  }
  return 2;
}