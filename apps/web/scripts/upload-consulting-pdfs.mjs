import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const products = [
  ["sme-business-toolkit", "01_SME_Business_Toolkit.pdf"],
  ["business-plan-builder", "02_Business_Plan_Builder.pdf"],
  ["cash-flow-planner", "03_12_Month_Cash_Flow_Planner.pdf"],
  ["financial-statements-pack", "04_Financial_Statements_Template_Pack.pdf"],
  ["tender-readiness-toolkit", "05_Tender_Readiness_Toolkit.pdf"],
  ["business-administration-pack", "06_Business_Administration_Pack.pdf"],
];

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required and must point to the dedicated HRIH Consulting Neon project.");
}

const sql = neon(connectionString);
const directory = resolve(process.cwd(), "product-assets", "consulting");

for (const [productId, fileName] of products) {
  const file = await readFile(resolve(directory, fileName));
  if (file.length < 8 || file.length > 10 * 1024 * 1024 || file.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new Error(fileName + " is not a valid PDF within the 10 MB limit.");
  }
  await sql.query(
    `INSERT INTO hrih_consulting.product_files (product_id, file_name, pdf_data)
     VALUES ($1, $2, decode($3, 'base64'))
     ON CONFLICT (product_id) DO UPDATE
       SET file_name = EXCLUDED.file_name, pdf_data = EXCLUDED.pdf_data, updated_at = now()`,
    [productId, fileName, file.toString("base64")],
  );
  process.stdout.write("Uploaded " + fileName + " (" + file.length + " bytes)\n");
}

const [result] = await sql.query(
  "SELECT count(*)::int AS product_files_ready FROM hrih_consulting.product_files",
);
if (Number(result.product_files_ready) !== products.length) {
  throw new Error("Expected six product files after upload; found " + result.product_files_ready + ".");
}
process.stdout.write("Verified all six HRIH Consulting PDF files in the private Neon table.\n");
