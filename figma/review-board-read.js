// Review Board reader (read-only). Paste into use_figma.
// Returns every card on the "★ Review Board" page: which frame it points at, its status,
// the human's notes and the agent's last reply. Cards are frames named "Card · <code>"
// with shared plugin data vivid/target = the frame's node id.
// Statuses (component set "Review Status"): Needs review, Approved – develop, Changes requested,
// Final – render, Scrap / Park, Closed.
const page = figma.root.children.find((p) => p.name === "★ Review Board");
if (!page) return { error: "No ★ Review Board page" };
await figma.setCurrentPageAsync(page);
const PLACEHOLDER = "Type notes here…";
const cards = page.findAll((n) => n.type === "FRAME" && n.name.startsWith("Card · "));
const out = [];
for (const c of cards) {
  const status = c.findOne((n) => n.type === "INSTANCE" && n.name === "Status");
  const notes = c.findOne((n) => n.type === "TEXT" && n.name === "Your_Notes");
  const reply = c.findOne((n) => n.type === "TEXT" && n.name === "Claude_Reply");
  let section = c.parent;
  while (section && section.type !== "SECTION") section = section.parent;
  out.push({
    card: c.id,
    code: c.getSharedPluginData("vivid", "code"),
    target: c.getSharedPluginData("vivid", "target"),
    round: section ? section.name : null,
    status: status ? (status.variantProperties || {}).Status : null,
    notes: notes && notes.characters !== PLACEHOLDER ? notes.characters : "",
    reply: reply ? reply.characters : "",
  });
}
// Anything the human has acted on comes first.
const order = { "Changes requested": 0, "Scrap / Park": 1, "Final – render": 2, "Approved – develop": 3, "Needs review": 4, Closed: 5 };
out.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
return { page: page.id, count: out.length, actionable: out.filter((c) => !["Needs review", "Closed"].includes(c.status)).length, cards: out };
