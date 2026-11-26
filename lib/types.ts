import type {
  APPLICATION_STATUSES,
  INSURANCE_TYPES,
  MARITAL_STATUSES,
  ROLES,
} from "./constants";

export type MaritalStatus = (typeof MARITAL_STATUSES)[number];
export type InsuranceType = (typeof INSURANCE_TYPES)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type Role = (typeof ROLES)[number];

export type Result<T> = { ok: true; data: T } | { ok: false; message: string };

export type Dealer = { dealer_id: number; dealer_name: string };

/** Input yang sudah tervalidasi dan dikonversi ke number. */
export type ApplicationInput = {
  fullName: string;
  nik: string;
  birthDate: string; // YYYY-MM-DD
  maritalStatus: MaritalStatus;
  spouseName: string | null;
  spouseNik: string | null;
  dealerId: number;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleType: string;
  vehicleColor: string;
  vehiclePrice: number;
  insuranceType: InsuranceType;
  downPayment: number;
  tenorMonths: number;
  interestRatePct: number;
};

export type ApplicationListItem = {
  application_id: number;
  application_no: string;
  vehicle_brand: string;
  vehicle_model: string;
  monthly_installment: number;
  status: ApplicationStatus;
  created_at: string;
  customers: { full_name: string; nik: string };
  dealers: { dealer_name: string };
};

export type ApplicationDetail = ApplicationListItem & {
  vehicle_type: string;
  vehicle_color: string;
  vehicle_price: number;
  insurance_type: InsuranceType;
  down_payment: number;
  tenor_months: number;
  interest_rate_pct: number;
  decision_note: string | null;
  decided_at: string | null;
  customers: {
    full_name: string;
    nik: string;
    birth_date: string;
    marital_status: MaritalStatus;
    spouse_name: string | null;
    spouse_nik: string | null;
  };
};
