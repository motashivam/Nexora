import fs from 'node:fs';
import path from 'node:path';

import type { CustomerRecord, FinancialGoalKind, Persona, RiskProfile } from '@/types/wealth';

/**
 * Customer data access over src/data/digital_wealth_customer_data.csv
 * (10,000 anonymized customers). Server-side only — parsed once per
 * process and cached in module scope.
 */

const CSV_PATH = path.join(process.cwd(), 'src', 'data', 'digital_wealth_customer_data.csv');
const EXPECTED_COLUMNS = 12;

let cache: Map<string, CustomerRecord> | null = null;

function parseCsv(): Map<string, CustomerRecord> {
  const raw = fs.readFileSync(CSV_PATH, 'utf8');
  const lines = raw.split(/\r?\n/);
  const records = new Map<string, CustomerRecord>();

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const cols = line.split(',');
    if (cols.length !== EXPECTED_COLUMNS) continue;

    const record: CustomerRecord = {
      id: cols[0].trim(),
      age: Number(cols[1]),
      gender: cols[2].trim(),
      annualIncomeUsd: Number(cols[3]),
      savingsUsd: Number(cols[4]),
      investmentsUsd: Number(cols[5]),
      riskProfile: cols[6].trim() as RiskProfile,
      essentialSpendUsd: Number(cols[7]),
      discretionarySpendUsd: Number(cols[8]),
      topSpendingCategory: cols[9].trim(),
      primaryGoal: cols[10].trim() as FinancialGoalKind,
      healthScore: Number(cols[11]),
    };

    if (!record.id || Number.isNaN(record.annualIncomeUsd)) continue;
    records.set(record.id, record);
  }

  return records;
}

function getAll(): Map<string, CustomerRecord> {
  if (!cache) cache = parseCsv();
  return cache;
}

export const DEFAULT_CUSTOMER_ID = 'CUST_10002';

/**
 * Curated demo identities — hand-picked rows that span the retail →
 * private-banking spectrum. Any of the 10,000 IDs works via ?customer=.
 */
export const personas: Persona[] = [
  {
    customerId: 'CUST_10002',
    name: 'Shivam Mehta',
    firstName: 'Shivam',
    segment: 'Salaried Professional',
    blurb: 'Mid-career, moderate risk, planning retirement early.',
  },
  {
    customerId: 'CUST_10032',
    name: 'Ananya Rao',
    firstName: 'Ananya',
    segment: 'Early Career',
    blurb: 'First job, building an investing habit from scratch.',
  },
  {
    customerId: 'CUST_10221',
    name: 'Kavita Sharma',
    firstName: 'Kavita',
    segment: 'Family Planner',
    blurb: "Two kids — children's education is the north star.",
  },
  {
    customerId: 'CUST_10062',
    name: 'Meera Krishnan',
    firstName: 'Meera',
    segment: 'Private Client · HNI',
    blurb: 'Senior executive; estate and tax questions need an RM.',
  },
  {
    customerId: 'CUST_10263',
    name: 'Rajiv Menon',
    firstName: 'Rajiv',
    segment: 'Pre-Retirement',
    blurb: 'Conservative allocator, five years from retiring.',
  },
];

export function getCustomerRecord(id: string): CustomerRecord | null {
  return getAll().get(id) ?? null;
}

export function getPersona(customerId: string): Persona | null {
  return personas.find((persona) => persona.customerId === customerId) ?? null;
}

/** Sanitizes the ?customer= param; falls back to the default demo customer. */
export function resolveCustomerId(param: string | undefined): string {
  if (param && getAll().has(param)) return param;
  return DEFAULT_CUSTOMER_ID;
}
