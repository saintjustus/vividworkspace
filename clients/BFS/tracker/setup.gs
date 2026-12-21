// BFS NE27 content tracker: setup (v7, 21 Dec 2026: every column whose header contains "BFS Notes" counts as a BFS notes
// column, e.g. "(old) V.1 - BFS Notes" and "(Current) V.2 - BFS Notes": BFS can edit them and they never stamp the row;
// v6, 17 Dec 2026: + "Last updated (auto)" stamp via onEdit; v5 15 Dec: BFS Notes + ESP Notes, colour per Status).
// Paste over everything in the Sheet's Extensions > Apps Script, Save, choose restructureTracker, Run.
// Columns are found by their header names, so moving columns around is fine. Re-running is safe.
//
// What restructureTracker does:
//   - removes the "Requested" and "Assets needed?" columns if they are still there
//   - Status: drop-down (In progress, Awaiting Assets, Needs Review, Complete), one colour per status
//   - notes: "BFS Notes" (BFS types here) then "ESP Notes" (ours, locked), then "Asset Upload", then "Assets Delivered"
//     ESP Notes starts as "TBD – awaiting assets: ..." for each row; it is only overwritten while it still holds
//     the old Ian H. log text (v7: an emptied cell stays empty)
//   - "Assets Delivered" is a Yes / No drop-down
//   - row heights and locks are rebuilt; BFS can edit only Reviewed?, the BFS Notes column(s) and Assets Delivered
//   - removes the old note-log trigger (no longer used)

const ISAIAH_EMAIL = 'isaiahmincher@gmail.com'; // can edit the locked columns too
const STATUSES = ['In progress', 'Awaiting Assets', 'Needs Review', 'Complete'];
const START_STATUS = {
  H1: 'In progress', H2: 'In progress', H3: 'In progress', H4: 'In progress', C1: 'In progress',
  H5: 'Awaiting Assets', C2: 'Awaiting Assets', C3: 'Awaiting Assets', C4: 'Awaiting Assets',
  C5: 'Awaiting Assets', C6: 'Awaiting Assets', C7: 'Awaiting Assets', 'HALO-1': 'Needs Review', 'HALO-2': 'In progress',
};
const ESP_START = {
  H1: 'Prefab components, digital tools, installed services, automated manufacturing',
  H2: 'Production builders, custom homes, repair & remodel, multi-family',
  H3: 'Trusses, wall panels, windows & doors, millwork, lumber',
  H4: 'Local specialists, customer interactions, facility aerials, delivery fleet',
  H5: 'Sponsor logos, sponsor tier list, placement rules',
  C1: 'BFS logo lockup, capability highlights, hero footage',
  C2: 'Facility aerials, lumberyards, distribution centers, delivery fleet, national stats',
  C3: 'Truss production, wall panel line, READY-FRAME®, door manufacturing, capacity stats',
  C4: 'Designers with plans, 3D models, structural designs, material takeoffs',
  C5: 'Material staging, truck loading, jobsite deliveries, crane lifts, install crews',
  C6: 'Sales reps, window & door specialists, millwork experts, custom designers',
  C7: 'myBLDR demo, Digs demo, Paradigm Vendo demo',
  'HALO-1': 'Delivery truck (side view), forklift with trusses',
  'HALO-2': 'Plants, yards, fleet, crews, stats',
};
const ORANGE = '#FDDCB5', GREEN = '#D3F0C4';
// blue = we're working, orange = waiting on BFS assets, yellow = waiting on BFS review, green = done
const STATUS_COLOURS = { 'In progress': '#D6E4FF', 'Awaiting Assets': ORANGE, 'Needs Review': '#FFF1A8', 'Complete': GREEN };

const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
function finder(sh) {
  const heads = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm);
  return (...keys) => { for (const k of keys) { const i = heads.findIndex((h) => h.startsWith(k)); if (i >= 0) return i + 1; } return 0; };
}
// Every BFS notes column (any header containing "bfs notes"), left to right.
function bfsCols(sh) {
  const heads = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm);
  return heads.map((h, i) => (h.includes('bfs notes') ? i + 1 : 0)).filter(Boolean);
}
function need(f, ...keys) { const c = f(...keys); if (!c) throw new Error('Column not found: ' + keys.join(' / ')); return c; }

function restructureTracker() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName('Tracker');
  const n = sh.getLastRow() - 1;

  // 1. Remove the redundant columns.
  for (const k of ['requested', 'assets needed']) { const c = finder(sh)(k); if (c) sh.deleteColumn(c); }

  // 2. Rename.
  let f = finder(sh);
  sh.getRange(1, need(f, 'esp notes', 'asset notes', 'assets requested')).setValue('ESP Notes');
  sh.getRange(1, need(f, 'upload folder', 'asset upload')).setValue('Asset Upload');
  sh.getRange(1, need(f, 'delivered', 'assets delivered')).setValue('Assets Delivered');
  sh.getRange(1, need(f, 'status')).setValue('Status');
  f = finder(sh);
  const bfsOld = bfsCols(sh).length ? 0 : f('add asset note');
  if (bfsCols(sh).length) {
    // already there (v7: possibly several, e.g. old V.1 + current V.2): leave names and order alone
  } else if (bfsOld) {
    sh.getRange(1, bfsOld).setValue('BFS Notes');
  } else {
    const c = f('esp notes');
    sh.insertColumnBefore(c);
    sh.getRange(1, c + 1, n + 1).copyTo(sh.getRange(1, c, n + 1), { formatOnly: true });
    sh.getRange(1, c).setValue('BFS Notes');
    sh.setColumnWidth(c, 220);
  }

  // 3. Order: BFS Notes, ESP Notes, Asset Upload, Assets Delivered.
  const order = ['bfs notes', 'esp notes', 'asset upload', 'assets delivered'];
  for (let i = 1; i < order.length; i++) {
    f = finder(sh);
    const bc = bfsCols(sh);
    const at = (k) => (k === 'bfs notes' ? bc[bc.length - 1] || 0 : f(k));
    const prev = at(order[i - 1]), cur = at(order[i]);
    if (!prev || !cur) continue;
    if (cur !== prev + 1) sh.moveColumns(sh.getRange(1, cur), prev + 1);
  }

  // 4. Values and drop-downs.
  f = finder(sh);
  const idC = need(f, 'id'), st = need(f, 'status'), rev = need(f, 'reviewed');
  const bfsAll = bfsCols(sh), esp = f('esp notes'), up = f('asset upload'), del = f('assets delivered');
  const ids = sh.getRange(2, idC, n).getValues().map((r) => String(r[0]).trim());
  const col = (c) => sh.getRange(2, c, n);

  const stR = col(st), stV = stR.getValues();
  stR.clearDataValidations();
  stR.setValues(stV.map((r, i) => [STATUSES.includes(r[0]) ? r[0] : (START_STATUS[ids[i]] || 'In progress')]))
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build())
    .setHorizontalAlignment('center');

  const eR = col(esp), eV = eR.getValues();
  eR.clearDataValidations();
  eR.setValues(eV.map((r, i) => {
    const v = String(r[0]).trim();
    const old = / · Ian H\.: /.test(v); // v7: an emptied ESP Notes cell stays empty
    return [old && ESP_START[ids[i]] ? `TBD – awaiting assets: ${ESP_START[ids[i]]}` : r[0]];
  })).setWrap(true).setHorizontalAlignment('left').setVerticalAlignment('top');

  for (const bc of bfsAll) {
    const bR = col(bc), bV = bR.getValues();
    bR.clearDataValidations().setValues(bV.map((r) => [typeof r[0] === 'boolean' || /^(true|false)$/i.test(String(r[0])) ? '' : r[0]]))
      .setWrap(true).setHorizontalAlignment('left').setVerticalAlignment('top');
  }

  const dR = col(del), dV = dR.getValues();
  dR.clearDataValidations();
  dR.setValues(dV.map((r) => [r[0] === true || r[0] === 'Yes' ? 'Yes' : 'No']))
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Yes', 'No'], true).setAllowInvalid(false).build())
    .setHorizontalAlignment('center');

  const rR = col(rev);
  if (!rR.getDataValidation()) rR.insertCheckboxes();

  // 5. Colours.
  const L = (c) => sh.getRange(1, c).getA1Notation().replace(/\d+/g, '');
  const rule = (ranges, formula, color) => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula).setBackground(color).setRanges(ranges).build();
  const assetCells = [...bfsAll.map(col), col(esp), col(up), col(del)];
  sh.setConditionalFormatRules([
    rule(assetCells, `=$${L(del)}2="Yes"`, GREEN),
    rule(assetCells, `=AND($${L(st)}2="Awaiting Assets",$${L(del)}2<>"Yes")`, ORANGE),
    rule([col(rev)], `=$${L(rev)}2=TRUE`, GREEN),
    rule([col(rev)], `=$${L(st)}2="Needs Review"`, STATUS_COLOURS['Needs Review']),
    ...Object.entries(STATUS_COLOURS).map(([v, c]) =>
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(v).setBackground(c).setRanges([col(st)]).build()),
  ]);
  sh.autoResizeRows(2, n);

  // 6. Locks: BFS can edit only Reviewed?, the BFS Notes columns and Assets Delivered.
  const me = Session.getEffectiveUser().getEmail();
  const lock = (p) => {
    p.addEditor(me);
    p.removeEditors(p.getEditors().map((e) => e.getEmail()).filter((e) => e !== me));
    if (ISAIAH_EMAIL) p.addEditor(ISAIAH_EMAIL);
    if (p.canDomainEdit()) p.setDomainEdit(false);
    return p;
  };
  ss.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach((p) => p.remove());
  lock(sh.protect().setDescription('Tracker: Vivid only, except Reviewed?, both BFS Notes columns, Assets Delivered'))
    .setUnprotectedRanges([col(rev), ...bfsAll.map(col), col(del)]);
  const howTo = ss.getSheetByName('How to use');
  if (howTo) lock(howTo.protect().setDescription('How to use: Vivid only'));

  // 7. The old note-log trigger isn't used any more.
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'onNoteEdit').forEach((t) => ScriptApp.deleteTrigger(t));

  ss.toast('BFS Notes / ESP Notes set, Status colours on.', 'Tracker updated');
}

// ---- v6 (Ian, 17 Dec 2026): "Last updated (auto)" column ----
// Simple trigger: runs on every manual edit, needs no authorisation.
// When Ian or Isaiah edits a row (any column except Reviewed?, the BFS Notes columns, Assets Delivered and the stamp itself),
// the row's "Last updated" cell gets the date/time + name, and its Reviewed? box is unticked so BFS sees there is
// something new to review. Edits made through the Sheets API (the agents) do not fire onEdit: the agent writes the
// stamp and unticks Reviewed? itself.
// Who: the owner (ian@vividlv.com) is always identified. A non-owner from another Google domain comes through with a
// blank email; the only non-owner who can edit the locked columns is Isaiah, so a blank email there means Isaiah.
const STAMP_NAMES = { 'ian@vividlv.com': 'Ian', 'imjustbeingian@gmail.com': 'Ian', [ISAIAH_EMAIL]: 'Isaiah' };
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sh = e.range.getSheet();
    if (sh.getName() !== 'Tracker') return;
    const r0 = Math.max(e.range.getRow(), 2), r1 = e.range.getLastRow();
    if (r1 < r0) return;
    const f = finder(sh);
    const stampC = f('last updated'), rev = f('reviewed'), idC = f('id');
    if (!stampC) return;
    const skip = [stampC, rev, ...bfsCols(sh), f('assets delivered')].filter(Boolean);
    let counts = false;
    for (let c = e.range.getColumn(); c <= e.range.getLastColumn(); c++) if (!skip.includes(c)) counts = true;
    if (!counts) return;
    let email = '';
    try { email = String((e.user && e.user.getEmail()) || Session.getActiveUser().getEmail() || '').toLowerCase(); } catch (x) { email = ''; }
    const name = email ? STAMP_NAMES[email] : 'Isaiah';
    if (!name) return; // anyone else: not a Vivid update
    const stamp = Utilities.formatDate(new Date(), e.source.getSpreadsheetTimeZone(), 'MMM d, yyyy h:mm a z') + ' \u00b7 ' + name;
    const ids = idC ? sh.getRange(r0, idC, r1 - r0 + 1).getValues() : [];
    for (let r = r0; r <= r1; r++) {
      if (idC && !String(ids[r - r0][0]).trim()) continue; // empty row
      sh.getRange(r, stampC).setValue(stamp);
      if (rev) sh.getRange(r, rev).setValue(false);
    }
  } catch (err) { console.error(err); }
}
