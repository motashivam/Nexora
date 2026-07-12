/** Module 6 — Relationship Manager escalation domain types. */

export interface RmProfile {
  id: string;
  name: string;
  /** Short initials for the avatar block, e.g. "AD". */
  initials: string;
  title: string;
  specialties: string[];
  languages: string[];
  /** Human-readable service promise, e.g. "Responds within 4 business hours". */
  sla: string;
}

export interface EscalationTrigger {
  key: string;
  label: string;
  detail: string;
  active: boolean;
}
