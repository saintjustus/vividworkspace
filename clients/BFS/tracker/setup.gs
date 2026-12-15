// BFS NE27 content tracker: setup and note log (v4, 15 Dec 2026: colour per Status).
// Paste over everything in the Sheet's Extensions > Apps Script, Save, choose restructureTracker, Run.
// Columns are found by their header names, so moving columns around is fine. Re-running is safe.
//
// What restructureTracker does:
//   - removes the "Requested" and "Assets needed?" columns
//   - Status: drop-down (In progress, Awaiting Assets, Needs Review, Complete), no checkbox
//   - "Assets requested" becomes "Asset Notes" (a locked, line-by-line log), with an "Add asset note" box before it
//   - "Upload folder" becomes "Asset Upload"; "Delivered" becomes "Assets Delivered" (Yes / No drop-down)
//   - colours, row heights and locks are rebuilt; BFS can edit only Reviewed?, Add asset note and Assets Delivered
//   - installs the trigger that moves each new note into Asset Notes as "Dec 15 · Ian H.: text"

const ISAIAH_EMAIL = 'isaiahmincher@gmail.com'; // can edit the locked columns too
const NAMES = { 'ian@vividlv.com': 'Ian H.', 'imjustbeingian@gmail.com': 'Ian H.', 'isaiahmincher@gmail.com': 'Isaiah M.' };
const STATUSES = ['In progress', 'Awaiting Assets', 'Needs Review', 'Complete'];
const START_STATUS = {
  H1: 'In progress', H2: 'In progress', H3: 'In progress', H4: 'In progress', C1: 'In progress',
  H5: 'Awaiting Assets', C2: 'Awaiting Assets', C3: 'Awaiting Assets', C4: 'Awaiting Assets',
  C5: 'Awaiting Assets', C6: 'Awaiting Assets', C7: 'Awaiting Assets', 'HALO-1': 'Needs Review', 'HALO-2': 'In progress',
};
const FIRST_NOTE = {
  H1: '4 video/pictures: 1) prefab / factory-built components, 2) digital tools, 3) installed services, 4) a new capability in action (automated manufacturing or precision cutting).',
  H2: '12 video/pictures, 3 per audience (Production, Custom, Repair & Remodel, Multi-Family): a wide hero shot, a close detail shot and a second hero shot.',
  H3: '6 video/pictures: 1) trusses, 2) wall panels, 3) windows & doors, 4) millwork, 5) lumber, 6) installed services.',
  H4: '2 video/pictures of local specialists working with customers, from two different markets (the layout shows Dallas and Atlanta; any two markets work).',
  H5: '46 sponsor logos: 2 Diamond, 3 Platinum, 3 Gold, 7 Silver, 28 Bronze, 3 outside-booth. SVG or PDF preferred (high-res PNG is OK). Plus the final tier list and any placement rules.',
  C1: 'To be confirmed once the layout is designed.',
  C2: '21 video/pictures across the map zoom-ins: facility and lumberyard aerials, distribution centers, trucks and fleet, crews on site. Plus validated national footprint stats.',
  C3: '1 video/picture of a plant or production line (trusses or wall panels), plus validated manufacturing capacity stats.',
  C4: '3 video/pictures: designers with architectural plans, 3D models or structural designs, and material takeoffs.',
  C5: '6 video/pictures, one per stage: 1) built, 2) staged, 3) loaded, 4) delivered, 5) set (crane lift), 6) installed (BFS crew).',
  C6: '4 video/pictures, one per role: 1) sales representative, 2) window & door specialist, 3) millwork expert, 4) custom designer.',
  C7: '3 screen recordings (video/pictures), one each: myBLDR, Digs, Paradigm Vendo.',
  'HALO-1': '2 video/pictures: 1) a BFS delivery truck from the side, 2) a forklift carrying trusses. Clean side-on angles work best.',
  'HALO-2': '6 video/pictures of BFS operations (plants, yards, fleet, crews), plus the validated stats to show.',
};
const ORANGE = '#FDDCB5', GREEN = '#D3F0C4';
// Status colours: blue = we're working, orange = waiting on BFS assets, yellow = waiting on BFS review, green = done.
const STATUS_COLOURS = { 'In progress': '#D6E4FF', 'Awaiting Assets': ORANGE, 'Needs Review': '#FFF1A8', 'Complete': GREEN };

const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
function finder(sh) {
  const heads = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm);
  return (...keys) => { for (const k of keys) { const i = heads.findIndex((h) => h.startsWith(k)); if (i >= 0) return i + 1; } return 0; };
}
function need(f, ...keys) { const c = f(...keys); if (!c) throw new Error('Column not found: ' + keys.join(' / ')); return c; }
const stampNow = () => Utilities.formatDate(new Date(), SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'MMM d');

function restructureTracker() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName('Tracker');
  const n = sh.getLastRow() - 1;

  // 1. Remove the redundant columns.
  for (const k of ['requested', 'assets needed']) { const c = finder(sh)(k); if (c) sh.deleteColumn(c); }

  // 2. Rename.
  let f = finder(sh);
  sh.getRange(1, need(f, 'assets requested', 'asset notes')).setValue('Asset Notes');
  sh.getRange(1, need(f, 'upload folder', 'asset upload')).setValue('Asset Upload');
  sh.getRange(1, need(f, 'delivered', 'assets delivered')).setValue('Assets Delivered');
  sh.getRange(1, need(f, 'status')).setValue('Status');

  // 3. "Add asset note" input box, just before Asset Notes.
  f = finder(sh);
  if (!f('add asset note')) {
    const c = f('asset notes');
    sh.insertColumnBefore(c);
    sh.getRange(1, c + 1, n + 1).copyTo(sh.getRange(1, c, n + 1), { formatOnly: true });
    sh.getRange(1, c).setValue('Add asset note\n(type, press Enter)');
    sh.setColumnWidth(c, 200);
  }

  // 4. Order: Add asset note, Asset Notes, Asset Upload, Assets Delivered.
  const order = ['add asset note', 'asset notes', 'asset upload', 'assets delivered'];
  for (let i = 1; i < order.length; i++) {
    f = finder(sh);
    const prev = f(order[i - 1]), cur = f(order[i]);
    if (cur !== prev + 1) sh.moveColumns(sh.getRange(1, cur), prev + 1);
  }

  // 5. Values and drop-downs.
  f = finder(sh);
  const idC = need(f, 'id'), st = need(f, 'status'), rev = need(f, 'reviewed'), add = f('add asset note');
  const notes = f('asset notes'), up = f('asset upload'), del = f('assets delivered');
  const ids = sh.getRange(2, idC, n).getValues().map((r) => String(r[0]).trim());
  const col = (c) => sh.getRange(2, c, n);

  const stR = col(st), stV = stR.getValues();
  stR.clearDataValidations();
  stR.setValues(stV.map((r, i) => [STATUSES.includes(r[0]) ? r[0] : (START_STATUS[ids[i]] || 'In progress')]))
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build())
    .setHorizontalAlignment('center');

  const nR = col(notes), nV = nR.getValues();
  nR.clearDataValidations();
  nR.setValues(nV.map((r, i) => [/ · .+?: /.test(String(r[0])) ? r[0] : (FIRST_NOTE[ids[i]] ? `${stampNow()} · Ian H.: ${FIRST_NOTE[ids[i]]}` : '')]))
    .setWrap(true).setHorizontalAlignment('left').setVerticalAlignment('top');

  col(add).clearDataValidations().setWrap(true).setHorizontalAlignment('left').setVerticalAlignment('top');

  const dR = col(del), dV = dR.getValues();
  dR.clearDataValidations();
  dR.setValues(dV.map((r) => [r[0] === true || r[0] === 'Yes' ? 'Yes' : 'No']))
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Yes', 'No'], true).setAllowInvalid(false).build())
    .setHorizontalAlignment('center');

  const rR = col(rev);
  if (!rR.getDataValidation()) rR.insertCheckboxes();

  // 6. Colours: orange = waiting on BFS, green = done.
  const L = (c) => sh.getRange(1, c).getA1Notation().replace(/\d+/g, '');
  const rule = (ranges, formula, color) => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula).setBackground(color).setRanges(ranges).build();
  const assetCells = [col(add), col(notes), col(up), col(del)];
  sh.setConditionalFormatRules([
    rule(assetCells, `=$${L(del)}2="Yes"`, GREEN),
    rule(assetCells, `=AND($${L(st)}2="Awaiting Assets",$${L(del)}2<>"Yes")`, ORANGE),
    rule([col(rev)], `=$${L(rev)}2=TRUE`, GREEN),
    rule([col(rev)], `=$${L(st)}2="Needs Review"`, STATUS_COLOURS['Needs Review']),
    ...Object.entries(STATUS_COLOURS).map(([v, c]) =>
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(v).setBackground(c).setRanges([col(st)]).build()),
  ]);
  sh.autoResizeRows(2, n);

  // 7. Locks: BFS can edit only Reviewed?, Add asset note and Assets Delivered.
  const me = Session.getEffectiveUser().getEmail();
  const lock = (p) => {
    p.addEditor(me);
    p.removeEditors(p.getEditors().map((e) => e.getEmail()).filter((e) => e !== me));
    if (ISAIAH_EMAIL) p.addEditor(ISAIAH_EMAIL);
    if (p.canDomainEdit()) p.setDomainEdit(false);
    return p;
  };
  ss.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach((p) => p.remove());
  lock(sh.protect().setDescription('Tracker: Vivid only, except Reviewed?, Add asset note, Assets Delivered'))
    .setUnprotectedRanges([col(rev), col(add), col(del)]);
  const howTo = ss.getSheetByName('How to use');
  if (howTo) lock(howTo.protect().setDescription('How to use: Vivid only'));

  // 8. Note-log trigger (runs as the owner, so it can write into the locked Asset Notes column).
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === 'onNoteEdit')) {
    ScriptApp.newTrigger('onNoteEdit').forSpreadsheet(ss).onEdit().create();
  }
  ss.toast('Columns rebuilt, Status drop-down, note log on.', 'Tracker updated');
}

// A note typed into "Add asset note" is appended to Asset Notes as "Dec 15 · First L.: text" and the box is cleared.
function onNoteEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== 'Tracker' || e.range.getRow() < 2 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return;
  const f = finder(sh);
  if (e.range.getColumn() !== f('add asset note')) return;
  const text = String(e.value || '').trim();
  if (!text) return;
  const email = String((e.user && e.user.getEmail()) || '').toLowerCase();
  const who = NAMES[email] || nameFromEmail(email) || 'BFS';
  const cell = sh.getRange(e.range.getRow(), f('asset notes'));
  const prev = String(cell.getValue()).trim();
  cell.setValue((prev ? prev + '\n' : '') + `${stampNow()} · ${who}: ${text}`);
  e.range.clearContent();
}

// "jane.doe@bldr.com" -> "Jane D." (Google only shares the editor's email for some accounts; otherwise the note says "BFS").
function nameFromEmail(email) {
  const parts = email.split('@')[0].split(/[._-]+/).filter(Boolean);
  if (parts.length < 2) return '';
  return parts[0][0].toUpperCase() + parts[0].slice(1) + ' ' + parts[1][0].toUpperCase() + '.';
}
