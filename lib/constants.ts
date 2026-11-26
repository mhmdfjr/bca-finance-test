export const MARITAL_STATUSES = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"] as const;
export const INSURANCE_TYPES = ["ALL_RISK", "TLO", "NONE"] as const;
export const TENORS = [12, 24, 36, 48, 60] as const;
export const APPLICATION_STATUSES = ["SUBMITTED", "APPROVED", "REJECTED"] as const;
export const ROLES = ["MARKETING", "APPROVER"] as const;

export const MIN_DP_PCT = 20;
export const MIN_AGE = 17;
export const MAX_INTEREST_PCT = 30;
export const MIN_REJECT_NOTE_LENGTH = 5;

export const MARITAL_LABELS: Record<(typeof MARITAL_STATUSES)[number], string> = {
  SINGLE: "Belum Menikah",
  MARRIED: "Menikah",
  DIVORCED: "Cerai Hidup",
  WIDOWED: "Cerai Mati",
};

export const INSURANCE_LABELS: Record<(typeof INSURANCE_TYPES)[number], string> = {
  ALL_RISK: "All Risk",
  TLO: "Total Loss Only",
  NONE: "Tanpa Asuransi",
};

export const STATUS_LABELS: Record<(typeof APPLICATION_STATUSES)[number], string> = {
  SUBMITTED: "Menunggu Approval",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
};

export const ROLE_LABELS: Record<(typeof ROLES)[number], string> = {
  MARKETING: "Marketing",
  APPROVER: "Atasan Marketing",
};
