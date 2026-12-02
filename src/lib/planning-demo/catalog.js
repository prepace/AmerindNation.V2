import { areas as sovereigntyAreas } from "../sovereignty/areas.js";

export const groups = [
  { id: "public", label: "Public", description: "Tribal, state, and local governments" },
  { id: "private", label: "Private", description: "For-profit and nonprofit organizations" },
];

export const types = [
  { id: "tribal", group: "public", label: "Tribal government", description: "The Nation sets its priorities and owns its plan." },
  { id: "state", group: "public", label: "State government", description: "Plan across agencies, facilities, and statewide programs." },
  { id: "local", group: "public", label: "Local government", description: "Plan around public facilities, local services, and council priorities." },
  { id: "for-profit", group: "private", label: "For-profit", description: "Plan around operations, capital decisions, and business continuity." },
  { id: "nonprofit", group: "private", label: "Nonprofit", description: "Plan around service delivery, available resources, and board decisions." },
];

const areaNames = {
  energy: "Energy",
  infrastructure: "Infrastructure",
  governance: "Governance",
  finance: "Finance",
  data: "Data",
};

function scope(slug, summary, maps, deliverable) {
  return { slug, name: areaNames[slug], summary, maps, deliverable };
}

const state = [
  scope("energy", "Decide which state facilities need reliable power first.", ["Agency facilities and critical services", "Outage records and existing backup power", "Capital budgeting and agency approvals"], "A sequence for evaluating backup power across the facility portfolio."),
  scope("infrastructure", "Choose which public assets to repair or replace first.", ["Asset condition by agency", "Dependencies between services", "Capital plan and maintenance cycles"], "A phased list of capital priorities with an owner for each next step."),
  scope("governance", "Clarify who can move a cross-agency decision forward.", ["Agency mandates", "Delegated decisions and agreements", "Review and approval points"], "A decision map identifying the responsible office and required reviews."),
  scope("finance", "Connect agency priorities to the budget cycle.", ["Appropriations and spending restrictions", "Agency budget requests", "Capital and operating obligations"], "A budget preparation schedule for the selected priorities."),
  scope("data", "Trace how agencies collect, maintain, and share records.", ["Systems of record", "Custody and sharing agreements", "Access, retention, and continuity"], "A records responsibility map and a sequence for addressing gaps."),
];

const local = [
  scope("energy", "Choose which public buildings need backup power first.", ["Emergency services and critical buildings", "Utility agreements and outage history", "Staff, council, and utility decisions"], "A prioritized building list and a brief that staff can bring to council."),
  scope("infrastructure", "Set local repair and replacement priorities.", ["Roads, municipal buildings, and service systems", "Condition and maintenance backlogs", "Capital improvement calendar"], "An ordered repair plan with the approvals each project needs."),
  scope("governance", "Show how a local priority moves from staff review to a decision.", ["Ordinances and delegations", "Department responsibilities", "Public meeting and approval steps"], "A map of local decisions and a schedule for bringing them forward."),
  scope("finance", "Match local priorities to available budget decisions.", ["Operating and capital budgets", "Restricted revenue and commitments", "Budget approval dates"], "A funding worklist for the next budget cycle."),
  scope("data", "Identify who holds the records local services rely on.", ["Department and vendor systems", "Access and records responsibilities", "Backups and service dependencies"], "A records inventory with steps to address gaps in access and recovery."),
];

const business = [
  scope("energy", "Keep critical operations running during a power interruption.", ["Critical equipment and operating hours", "Owned and leased sites", "Utility, owner, and landlord decisions"], "A continuity plan with the site decisions needed to move forward."),
  scope("infrastructure", "Prioritize facility improvements around operating needs.", ["Site condition and lease obligations", "Equipment dependencies", "Maintenance windows and approvals"], "A sequence for site improvements with responsibilities for each step."),
  scope("governance", "Clarify who can approve spending and operating changes.", ["Ownership and delegated authority", "Management and board responsibilities", "Contracts requiring outside approval"], "A decision guide for the proposed work."),
  scope("finance", "Prepare capital decisions alongside operating commitments.", ["Cash commitments", "Capital requests and review dates", "Available financing options"], "An ordered capital action plan for management review."),
  scope("data", "Map the records that support day-to-day operations.", ["Business systems and data owners", "Vendor terms and access", "Backups and recovery responsibilities"], "A data ownership and continuity plan."),
];

const nonprofit = [
  scope("energy", "Keep essential community services open during an outage.", ["Programs and service hours", "Facility power and lease arrangements", "Staff, board, and landlord responsibilities"], "A service continuity plan with a sequence of facility decisions."),
  scope("infrastructure", "Improve the spaces where programs operate.", ["Program space and accessibility needs", "Lease and maintenance duties", "Capital restrictions and approval steps"], "A facility work plan tied to service priorities."),
  scope("governance", "Clarify board and staff responsibilities for the next decision.", ["Bylaws and delegations", "Committee responsibilities", "Approval and reporting cycles"], "A decision calendar for the board and staff."),
  scope("finance", "Plan spending around the resources each program can use.", ["Restricted and unrestricted funds", "Program obligations", "Board budget and reporting cycles"], "A program funding worklist for board review."),
  scope("data", "Map how the organization looks after program records.", ["Program information and consent practices", "Access for staff and service partners", "Retention, backups, and reporting needs"], "A records stewardship plan with clear staff responsibilities."),
];

const tribal = sovereigntyAreas.map((area) => ({
  slug: area.slug,
  name: area.name,
  summary: `This plan ${area.purpose}`,
  maps: area.maps,
  deliverable: `The Nation keeps its written plan. Amerind prepares an application for ${area.application}`,
}));

const scopes = new Map([
  ["tribal", tribal], ["state", state], ["local", local],
  ["for-profit", business], ["nonprofit", nonprofit],
]);

export function getAreas(typeId) {
  return scopes.get(typeId) ?? [];
}
