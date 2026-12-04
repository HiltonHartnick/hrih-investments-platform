import { neon } from "@neondatabase/serverless";

export async function consultingQuery<T extends Record<string, unknown>>(
  statement: string,
  parameters: unknown[] = [],
): Promise<T[]> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("The dedicated HRIH Consulting database is not configured.");
  const sql = neon(connectionString);
  return await sql.query(statement, parameters) as T[];
}
