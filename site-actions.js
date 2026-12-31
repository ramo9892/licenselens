const RULES = {
  "MIT": { commercial: true, copyleft: false, note: "Permissive; keep copyright & license notice." },
  "APACHE-2.0": { commercial: true, copyleft: false, note: "Permissive + patent grant; keep NOTICE & changes." },
  "CC-BY-4.0": { commercial: true, copyleft: false, note: "Commercial OK with attribution & change notes." },
  "CC-BY-NC-4.0": { commercial: false, copyleft: false, note: "Non-commercial only; blocks commercial SaaS/resale." },
  "GPL-3.0": { commercial: true, copyleft: true, note: "Strong copyleft; derivatives must be GPL-3.0." }
};

export function registerActions(actions) {
  actions.register({
    name: "check_license_compatibility",
    description: "Check commercial and open-source compatibility for a list of SPDX/CC licenses.",
    inputSchema: {
      type: "object",
      properties: {
        licenses: { type: "array", items: { type: "string" } },
        commercial: { type: "boolean", default: true }
      },
      required: ["licenses"]
    },
    async execute({ licenses = [], commercial = true }) {
      const normalized = licenses.map(l => String(l).trim().toUpperCase());
      const unknown = normalized.filter(l => !RULES[l]);
      const items = normalized.filter(l => RULES[l]).map(l => ({ license: l, ...RULES[l] }));
      const blocked = commercial && items.some(i => !i.commercial);
      const copyleft = items.some(i => i.copyleft);
      const status = unknown.length ? "review_needed" : blocked ? "incompatible" : copyleft ? "compatible_with_copyleft" : "compatible";
      return { ok: true, status, commercial, items, unknown };
    }
  });
}

export class SiteActions {
  static registerActions(actions) { registerActions(actions); }
}
export default SiteActions;
