import schema from "./template-schema.json";

const plans = {
  review: "I have a plan to review",
  develop: "I need help developing a plan",
  unsure: "I’m not sure yet",
};

const audiences = {
  government: "Tribal or local government",
  business: "Business owner",
};

const transactions = {
  "working-capital": "Working capital",
  equipment: "Equipment",
  "commercial-real-estate": "Commercial real estate",
  construction: "Construction",
  "business-acquisition": "Business acquisition",
  startup: "Startup",
  refinancing: "Refinancing",
  "bridge-financing": "Bridge financing",
  "project-financing": "Project financing",
  "tribal-borrower": "Tribal borrower or Tribal project",
  "invoice-factoring": "Invoice factoring",
};

export function readFundingContext(query = {}) {
  const unique = (value) => [...new Set(Array.isArray(value) ? value : [value])];
  const [plan] = unique(query.plan).filter((value) => Object.hasOwn(plans, value));
  const transaction = unique(query.transaction).filter((value) => Object.hasOwn(transactions, value));
  const [audience] = unique(query.for).filter((value) => Object.hasOwn(audiences, value));
  const [templateId] = unique(query.template);
  const template = schema.templates.find(({ id }) => id === templateId);
  return {
    for: audience,
    audienceLabel: audiences[audience],
    plan,
    planLabel: plans[plan],
    template: template?.id,
    templateTitle: template?.title,
    transaction,
    transactionLabels: transaction.map((value) => transactions[value]),
  };
}

export function fundingHref(path, context) {
  const { for: audience, plan, transaction, template } = readFundingContext(context);
  const params = new URLSearchParams();
  if (audience) params.set("for", audience);
  if (plan) params.set("plan", plan);
  if (template) params.set("template", template);
  for (const type of transaction) params.append("transaction", type);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
