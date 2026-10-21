/**
 * ORAC SYSTEMS — INDUSTRIAL B2B MARKETING & CAPABILITY BRIEFS
 * Executive-grade copy designed for mine general managers, plant engineers,
 * procurement directors, and tender evaluation committees.
 */

export const DIVISION_ADS = {
  "Engineering Division": {
    badge: "Industrial Mechanical Engineering",
    tagline: "Turnkey Mechanical & Materials Handling Engineering",
    headline: "Zero-Downtime Overland Conveyor Splicing, Laser Alignment & Plant Reliability Solutions.",
    audience: "Mine Operations Managers, Processing Plant Superintendents, Mechanical Maintenance Engineers.",
    problem: "Unplanned plant stoppages, conveyor splice tears, and drive misalignment cost Zimbabwean mines between $15,000 and $45,000 per hour in lost throughput.",
    solution: "Orac delivers certified 24/7 emergency hot vulcanizing, sub-millimeter laser optical shaft alignment, dynamic balancing, and complete conveyor component overhaul with guaranteed turnaround SLAs.",
    impact: "Extended mean-time-between-failures (MTBF) by 40%, eliminated coupling vibration, and restored 100% ore haulage capacity during critical production runs.",
    specs: [
      "Hot vulcanized belt splicing up to 2400mm width (EP, ST, Steel Cord)",
      "Wireless dual-axis laser shaft alignment with thermal growth offset",
      "Dynamic in-situ balancing up to ISO 1940 Grade 2.5",
      "Heavy idler roller manufacturing with labyrinth triple-seal protection",
    ],
    offer: "Request an immediate Technical Site Survey or 24/7 emergency dispatch across all Zimbabwean mining corridors.",
    metrics: "20+ Years Track Record • 99.4% First-Pass Splice Integrity • ISO 9001 & SHEQ Compliant",
  },

  "Construction Division": {
    badge: "Heavy Civil & Infrastructure",
    tagline: "Engineered Civil Works, Precast & Heavy Paving Solutions",
    headline: "Heavy-Duty 80mm & 100mm Interlocking Pavers Engineered for 40+ Ton Mining Axle Loads.",
    audience: "Civil Infrastructure Directors, Logistics Yard Managers, Municipal & Mining Camp Developers.",
    problem: "Standard asphalt and unreinforced surfaces deteriorate rapidly under heavy haulage trucks, causing axle damage, mud bogging, and constant resurfacing capital drain.",
    solution: "High-density hydraulic block pressing delivering compressive strengths exceeding 45 MPa, precision sub-base grading, and complete mechanized laying.",
    impact: "Maintenance-free heavy haul roads and industrial logistics yards designed for 25+ year operational lifecycles under extreme axle weights.",
    specs: [
      "45+ MPa Compressive Strength Certified Interlocking Blocks",
      "80mm (Heavy Logistics / Transit) and 100mm (Mining Haul Yard) profiles",
      "Heavy-duty cast curb stones, open drains, and precast civil culverts",
      "Turnkey site compaction, laser grading, and automated paving crews",
    ],
    offer: "Book a site grading assessment and receive an itemized civil supply & installation schedule.",
    metrics: "45,000+ m² Successfully Paved • High Abrasion Resistance • SABS / Standards Association of Zimbabwe Compliant",
  },

  "Logistics & Equipment Division": {
    badge: "Heavy Rigging & Fleet Hire",
    tagline: "Engineered Tandem Lifts, Mobile Cranes & Abnormal Transport",
    headline: "Certified Mobile Crane Fleet (25 Ton to 100 Ton) with Certified Rigging Superintendents.",
    audience: "Project Directors, Structural Erection Contractors, Turnkey Shutdown Coordinators.",
    problem: "Critical plant shutdowns and mill shell installations risk catastrophic delays or safety infractions when lift engineering is subcontracted without certified rigging plans.",
    solution: "Modern hydraulic all-terrain mobile cranes, certified rigging crews, 3D CAD lift planning, calibrated load cells, and full SHEQ risk assessments.",
    impact: "Zero-incident execution on high-tonnage plant retrofits, crusher mantle replacements, and conveyor transfer tower installations.",
    specs: [
      "25T, 50T, 70T, and 100T All-Terrain Telescopic Cranes",
      "Certified Coded Riggers and Crane Operators (NSSA certified)",
      "Heavy low-bed abnormal transport trailers for equipment mobilization",
      "Engineered tandem lift design and computerized load moment monitoring",
    ],
    offer: "Inquire about dedicated shutdown crane hire packages or emergency breakdown mobilization.",
    metrics: "100% Zero-LTI Safety Record • Complete Rigging Gear Certification • Nationwide Corridor Coverage",
  },
};

/**
 * Custom bespoke B2B marketing copy for key showcase projects
 */
export const BESPOKE_PROJECT_ADS = {
  "proj-1": {
    tagline: "High-Tension Overland Conveyor Splicing",
    headline: "How Orac Restored Zimplats Selous Concentrator Overland Feed Without Production Overrun.",
    problem: "Severe ply separation and edge delamination on a 1200mm high-tonnage trunk conveyor threatened an unpredicted multi-day mill shutdown.",
    solution: "Mobilized mobile hot vulcanizing teams with sectional hydraulic vulcanizing platens within 3 hours. Re-spliced, clamped, and tension-tested on site.",
    impact: "Plant restarted 6 hours ahead of scheduled maintenance window with zero recorded vibration or tracking drift.",
    metrics: "Zero Unplanned Stoppages • 100% NDT Splice Test Pass Rate",
  },
  "proj-2": {
    tagline: "Precision Dynamic Drive Balancing",
    headline: "Sub-Millimeter Vibration Elimination on Freda Rebecca Primary Ball Mill Drives.",
    problem: "Excessive drive-train vibration (exceeding 8.2 mm/s RMS) causing accelerated bearing wear and risking catastrophic gearbox pinion failure.",
    solution: "Laser optical geometry alignment and dual-plane in-situ dynamic balancing performed under operating temperature conditions.",
    impact: "Vibration dropped from 8.4 mm/s to 1.1 mm/s (well within ISO 10816-3 Class I rigid standards), quadrupling bearing life expectancy.",
    metrics: "7.3 mm/s Vibration Reduction • $85,000 Saved in Capital Gearbox Overhauls",
  },
  "proj-3": {
    tagline: "Abrasion-Resistant Material Transfer",
    headline: "Hardox 500 Wear-Resistant Transfer Chute Fabrication for Lafarge Clinker Plants.",
    problem: "Highly abrasive hot clinker was eroding standard carbon steel transfer hoppers every 6 weeks, causing airborne dust and frequent patching stoppages.",
    solution: "Engineered and fabricated custom Hardox 500 lined modular transfer chutes with quick-change mechanical wear plates and ceramic impact blocks.",
    impact: "Extended chute operational lifespan from 6 weeks to over 14 months continuous duty without replacement.",
    metrics: "10x Wear Life Improvement • 100% Elimination of Clinker Blow-by",
  },
};

/**
 * Builds a standardized B2B Capability / Marketing Ad Brief from any project or service
 */
export function buildCapabilityAd(item = {}, type = "project") {
  const isProject = type === "project" || item.client !== undefined;
  
  const id = item.id || `item-${Date.now()}`;
  const title = item.title || "Turnkey Engineering Solution";
  const sector = item.sector || (isProject ? "Mining & Heavy Industry" : item.division || "Mechanical Engineering");
  const client = item.client || (isProject ? "Tier-One Industrial Client" : "Orac Systems Contracting");
  const division = item.division || (sector.includes("Civil") || sector.includes("Paver") ? "Construction Division" : "Engineering Division");
  
  const divisionDefaults = DIVISION_ADS[division] || DIVISION_ADS["Engineering Division"];
  const custom = BESPOKE_PROJECT_ADS[id] || {};

  const headline = custom.headline || item.summary || divisionDefaults.headline;
  const tagline = custom.tagline || (isProject ? `${client} Operational Case Brief` : divisionDefaults.tagline);
  const problem = custom.problem || divisionDefaults.problem;
  const solution = item.scope || custom.solution || divisionDefaults.solution;
  const impact = item.result || item.outcome || custom.impact || divisionDefaults.impact;
  const specs = item.specs || divisionDefaults.specs;
  const offer = divisionDefaults.offer;
  const metrics = custom.metrics || divisionDefaults.metrics;

  // Formatted pitch for clipboard forwarding to procurement / executive teams
  const pitchText = `*ORAC SYSTEMS (HANDON ENTERPRISES PVT LTD) — EXECUTIVE CAPABILITY BRIEF*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📌 *CAPABILITY / CONTRACT:* ${title}\n` +
    `🏢 *SECTOR & CLIENT:* ${sector} | ${client}\n` +
    `📋 *OVERVIEW:* ${headline}\n\n` +
    `⚠️ *OPERATING CHALLENGE:* ${problem}\n\n` +
    `⚙️ *ENGINEERED SOLUTION:* ${solution}\n\n` +
    `🏆 *VERIFIED OUTCOME:* ${impact}\n\n` +
    `📊 *KEY METRICS:* ${metrics}\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📞 24/7 Technical Directorate: +263 777 851 134 / +263 789 020 622\n` +
    `🌐 Official Portal: https://oracsystems.co.zw`;

  return {
    id,
    title,
    sector,
    client,
    division,
    image: item.image,
    headline,
    tagline,
    problem,
    solution,
    impact,
    specs,
    offer,
    metrics,
    pitchText,
  };
}
