export const CONSULTING_PRODUCTS = {
  "sme-business-toolkit": { title: "SME Business Toolkit", amountCents: 24900, objectPath: "products/01_SME_Business_Toolkit.pdf" },
  "business-plan-builder": { title: "Business Plan Builder", amountCents: 14900, objectPath: "products/02_Business_Plan_Builder.pdf" },
  "cash-flow-planner": { title: "12-Month Cash-Flow Planner", amountCents: 14900, objectPath: "products/03_12_Month_Cash_Flow_Planner.pdf" },
  "financial-statements-pack": { title: "Financial Statements Template Pack", amountCents: 19900, objectPath: "products/04_Financial_Statements_Template_Pack.pdf" },
  "tender-readiness-toolkit": { title: "Tender Readiness Toolkit", amountCents: 24900, objectPath: "products/05_Tender_Readiness_Toolkit.pdf" },
  "business-administration-pack": { title: "Business Administration Pack", amountCents: 19900, objectPath: "products/06_Business_Administration_Pack.pdf" },
} as const;
export type ConsultingProductId = keyof typeof CONSULTING_PRODUCTS;
export function isConsultingProductId(value: unknown): value is ConsultingProductId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(CONSULTING_PRODUCTS, value);
}
