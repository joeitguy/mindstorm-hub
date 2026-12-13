import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPin, verifyPinHash } from './pinAuth';
import { evaluateSlaStatus } from './slaEngine';
import {
  applyDateUpdateWithCascade,
  collectSubtreeIds,
  detectScheduleConflicts,
  getChildDepth,
  reorderSiblingItem,
  wouldCreateDependencyCycle,
} from './treeUtils';
import { buildSmsUpdateSummary, buildWeeklyDigestSummary } from './digestFormatter';
import {
  buildReadmeLibrary,
  extractReadmeHeadings,
  MASTER_HUB_README_ID,
} from '../services/readmeLibrary';
import { createSeedWorkspace } from '../services/seedData';
import type { FlowDependencyRecord, FlowItemRecord } from '../types/schema';

function makeItem(overrides: Partial<FlowItemRecord>): FlowItemRecord {
  return {
    id: 'item-1',
    org_id: 'org-1',
    parent_id: null,
    depth: 0,
    title: 'Sample Item',
    sort_order: 0,
    is_completed: false,
    completed_at: null,
    start_date: '2026-12-06',
    due_date: '2026-12-10',
    sla_rule: { type: 'none' },
    created_at: '2026-12-06T08:00:00.000Z',
    updated_at: '2026-12-06T08:00:00.000Z',
    ...overrides,
  };
}

test('PIN hash verification succeeds for Admin and Lamar defaults and rejects wrong PINs', () => {
  const adminHash = hashPin('mst1919!');
  const lamarHash = hashPin('getsassy1');
  assert.notEqual(adminHash, 'mst1919!');
  assert.equal(verifyPinHash('mst1919!', adminHash), true);
  assert.equal(verifyPinHash('getsassy1', lamarHash), true);
  assert.equal(verifyPinHash('wrongpin', adminHash), false);
});

test('SLA Engine evaluates Daily Cutoff across On Track, At Risk, and Breached', () => {
  const item = makeItem({
    sla_rule: { type: 'daily_cutoff', daily_cutoff_time: '15:00', warning_window_minutes: 120 },
  });

  const morning = new Date(2026, 11, 6, 10, 0, 0);
  const warningWindow = new Date(2026, 11, 6, 13, 30, 0);
  const afterCutoff = new Date(2026, 11, 6, 15, 15, 0);

  assert.equal(evaluateSlaStatus(item, morning).status, 'on_track');
  assert.equal(evaluateSlaStatus(item, warningWindow).status, 'at_risk');
  assert.equal(evaluateSlaStatus(item, afterCutoff).status, 'breached');
});

test('SLA Engine evaluates Relative Turnaround and Hard Deadline accurately', () => {
  const now = new Date('2026-12-06T12:00:00.000Z');
  const breachedRel = makeItem({
    created_at: '2026-12-05T10:00:00.000Z',
    sla_rule: { type: 'relative_turnaround', turnaround_hours: 24, warning_window_minutes: 180 },
  });
  assert.equal(evaluateSlaStatus(breachedRel, now).status, 'breached');

  const atRiskHard = makeItem({
    sla_rule: {
      type: 'hard_deadline',
      hard_deadline_at: '2026-12-06T13:00:00.000Z',
      warning_window_minutes: 120,
    },
  });
  assert.equal(evaluateSlaStatus(atRiskHard, now).status, 'at_risk');

  const doneItem = makeItem({
    is_completed: true,
    completed_at: '2026-12-06T11:00:00.000Z',
    sla_rule: { type: 'hard_deadline', hard_deadline_at: '2026-12-06T10:00:00.000Z' },
  });
  assert.equal(evaluateSlaStatus(doneItem, now).status, 'completed');
});

test('Strict 3-level nesting prevents depth beyond Sub-task (depth 2)', () => {
  assert.equal(getChildDepth(null), 0);
  assert.equal(getChildDepth(0), 1);
  assert.equal(getChildDepth(1), 2);
  assert.equal(getChildDepth(2), null);
});

test('Sibling priority reorder and cascading subtree deletion work cleanly', () => {
  const items = [
    makeItem({ id: 'p1', depth: 0, sort_order: 0, title: 'Project A' }),
    makeItem({ id: 'p2', depth: 0, sort_order: 1, title: 'Project B' }),
    makeItem({ id: 't1', parent_id: 'p1', depth: 1, sort_order: 0, title: 'Task 1' }),
    makeItem({ id: 's1', parent_id: 't1', depth: 2, sort_order: 0, title: 'Sub 1' }),
  ];

  const { items: reordered, moved } = reorderSiblingItem(items, 'p2', 'up');
  assert.equal(moved, true);
  assert.equal(reordered.find((i) => i.id === 'p2')?.sort_order, 0);
  assert.equal(reordered.find((i) => i.id === 'p1')?.sort_order, 1);

  const subtree = collectSubtreeIds(items, 'p1');
  assert.deepEqual([...subtree].sort(), ['p1', 's1', 't1']);
});

test('Finish-to-Start dependency cycle detection, Auto-Cascade ON, and Conflict detection OFF', () => {
  const items = [
    makeItem({ id: 'a', start_date: '2026-12-01', due_date: '2026-12-04' }),
    makeItem({ id: 'b', start_date: '2026-12-04', due_date: '2026-12-07' }),
    makeItem({ id: 'c', start_date: '2026-12-07', due_date: '2026-12-09' }),
  ];
  const deps: FlowDependencyRecord[] = [
    { id: 'd1', org_id: 'org-1', predecessor_id: 'a', successor_id: 'b', type: 'FS', created_at: '' },
    { id: 'd2', org_id: 'org-1', predecessor_id: 'b', successor_id: 'c', type: 'FS', created_at: '' },
  ];

  assert.equal(wouldCreateDependencyCycle(deps, 'c', 'a'), true);
  assert.equal(wouldCreateDependencyCycle(deps, 'a', 'c'), false);

  // Move A forward by 3 days with Auto-Cascade ON -> B and C cascade transitively
  const cascaded = applyDateUpdateWithCascade(items, deps, 'a', '2026-12-04', '2026-12-07', true);
  assert.equal(cascaded.items.find((i) => i.id === 'b')?.start_date, '2026-12-07');
  assert.equal(cascaded.items.find((i) => i.id === 'b')?.due_date, '2026-12-10');
  assert.equal(cascaded.items.find((i) => i.id === 'c')?.start_date, '2026-12-10');
  assert.equal(cascaded.items.find((i) => i.id === 'c')?.due_date, '2026-12-12');
  assert.deepEqual(cascaded.cascadedIds, ['b', 'c']);

  // Move A forward by 3 days with Auto-Cascade OFF -> B stays overlapping and conflict is detected
  const manual = applyDateUpdateWithCascade(items, deps, 'a', '2026-12-04', '2026-12-07', false);
  assert.equal(manual.items.find((i) => i.id === 'b')?.start_date, '2026-12-04');
  const conflicts = detectScheduleConflicts(manual.items, deps);
  assert.equal(conflicts.conflictingDependencyIds.has('d1'), true);
  assert.equal(conflicts.conflictingItemIds.has('b'), true);
});

test('Seed data initializes 5 roadmap projects and produces non-empty SMS & Weekly Digest summaries', () => {
  const seed = createSeedWorkspace(new Date('2026-12-06T14:00:00.000Z'));
  const projects = seed.flow_items.filter((i) => i.depth === 0);
  assert.equal(projects.length, 5);
  assert.equal(seed.portal_tiles.length, 8);

  const sms = buildSmsUpdateSummary({
    orgName: seed.organization.name,
    actorName: 'Lamar',
    items: seed.flow_items,
    notes: seed.flow_notes,
  });
  assert.match(sms.text, /Get Sassy Family Update \(Lamar\)/);
  assert.match(sms.smsHref, /^sms:/);

  const digest = buildWeeklyDigestSummary({
    orgName: seed.organization.name,
    items: seed.flow_items,
    dependencies: seed.flow_dependencies,
    notes: seed.flow_notes,
    now: new Date('2026-12-06T14:00:00.000Z'),
  });
  assert.ok(digest.lamarNotes.length >= 4);
  assert.ok(digest.completedMilestones.length >= 2);
  assert.ok(digest.atRiskOrBreachedSlas.length >= 2);
});

test('README library generates 20-page Hub Master README, per-tile READMEs, and custom tile scaffolds', () => {
  const seed = createSeedWorkspace(new Date('2026-12-06T14:00:00.000Z'));
  const customTile = {
    id: 'tile-custom-99',
    org_id: seed.organization.id,
    title: 'Returns Analytics',
    subtitle: 'Custom returns trend reporting',
    route_type: 'internal_tab' as const,
    target_path: '#returns',
    cover_image_url: null,
    icon_name: 'layers',
    badge_text: 'Beta',
    sort_order: 99,
    is_active: true,
    updated_at: seed.organization.updated_at,
  };

  const docs = buildReadmeLibrary(seed.organization, [...seed.portal_tiles, customTile]);
  const master = docs.find((d) => d.id === MASTER_HUB_README_ID);
  assert.ok(master, 'Master Hub README must exist');

  const masterHeadings = extractReadmeHeadings(master.content);
  assert.equal(masterHeadings.length, 20, 'Master Hub README should have 20 page sections');

  const tileDocs = docs.filter((d) => d.category === 'tile');
  assert.equal(tileDocs.length, seed.portal_tiles.length + 1);
  const customDoc = tileDocs.find((d) => d.id === 'readme-tile-tile-custom-99');
  assert.ok(customDoc && customDoc.content.includes('Returns Analytics'));

  assert.ok(master.content.includes(':::diagram:architecture'));
  assert.ok(master.content.includes(':::diagram:database'));
  assert.ok(master.content.includes(':::diagram:workflows'));
  assert.ok(master.content.includes(':::diagram:automation'));
  assert.ok(master.content.includes(':::diagram:qr-barcode'));
  assert.ok(master.content.includes(':::screenshot:01-pin-gate'));
  assert.ok(master.content.includes(':::screenshot:06-portal-admin'));
});

