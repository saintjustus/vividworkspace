// BFS NE27 content tracker: one-time setup. Paste into the Sheet's Extensions > Apps Script, Save, then run setupTracker.
// It turns the tick columns into checkboxes, fits the row heights, and locks everything except the two BFS tick columns.
// Re-running it is safe: it replaces its own protections.

const ISAIAH_EMAIL = ''; // optional: Isaiah's Google account email, so he can also edit the locked columns

function setupTracker() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName('Tracker');
  const last = sh.getLastRow();

  // G Reviewed (BFS), H Requested (Vivid), J Delivered (BFS): TRUE/FALSE values become ticked/unticked boxes.
  ['G', 'H', 'J'].forEach(c => sh.getRange(`${c}2:${c}${last}`).insertCheckboxes());
  sh.autoResizeRows(2, last - 1);

  const me = Session.getEffectiveUser().getEmail();
  const lock = (p) => {
    p.addEditor(me);
    p.removeEditors(p.getEditors().map(e => e.getEmail()).filter(e => e !== me));
    if (ISAIAH_EMAIL) p.addEditor(ISAIAH_EMAIL);
    if (p.canDomainEdit()) p.setDomainEdit(false);
    return p;
  };

  ss.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(p => p.remove());
  lock(sh.protect().setDescription('Tracker: Vivid only, except Reviewed and Delivered'))
    .setUnprotectedRanges([sh.getRange(`G2:G${last}`), sh.getRange(`J2:J${last}`)]);
  const howTo = ss.getSheetByName('How to use');
  if (howTo) lock(howTo.protect().setDescription('How to use: Vivid only'));

  // The editor can't always show a pop-up (getUi fails when run from Apps Script), so log and toast instead.
  Logger.log('Tracker set up: checkboxes added, Vivid columns locked.');
  ss.toast('Checkboxes added, Vivid columns locked.', 'Tracker set up');
}
