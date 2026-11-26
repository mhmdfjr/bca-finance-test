import { z } from "zod";
import {
  INSURANCE_TYPES,
  MARITAL_STATUSES,
  MAX_INTEREST_PCT,
  MIN_AGE,
  MIN_DP_PCT,
  TENORS,
} from "./constants";
import type { ApplicationInput } from "./types";

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} wajib diisi`).max(max, `${label} maksimal ${max} karakter`);

const rupiahField = (label: string) =>
  z.string().trim().regex(/^\d{1,13}$/, `${label} harus berupa angka bulat`);

function parseDate(s: string): Date | null {
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const valid =
    dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  return valid ? dt : null;
}

function ageYears(birth: Date, now: Date = new Date()): number {
  const age = now.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday =
    now.getUTCMonth() < birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate());
  return beforeBirthday ? age - 1 : age;
}

const toNumber = (s: string): number => (/^\d+$/.test(s) ? Number(s) : NaN);

export const applicationFormSchema = z
  .object({
    fullName: required("Nama", 100).min(2, "Nama minimal 2 karakter"),
    nik: z.string().trim().regex(/^\d{16}$/, "NIK harus 16 digit angka"),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal lahir tidak valid"),
    maritalStatus: z.enum(MARITAL_STATUSES, {
      error: "Pilih status perkawinan",
    }),
    spouseName: z.string().trim().max(100, "Nama pasangan maksimal 100 karakter").default(""),
    spouseNik: z.string().trim().default(""),
    dealerId: z.string().regex(/^\d+$/, "Pilih dealer"),
    vehicleBrand: required("Merk", 50),
    vehicleModel: required("Model", 50),
    vehicleType: required("Tipe", 50),
    vehicleColor: required("Warna", 50),
    vehiclePrice: rupiahField("Harga kendaraan"),
    insuranceType: z.enum(INSURANCE_TYPES, {
      error: "Pilih jenis asuransi",
    }),
    downPayment: rupiahField("Down payment"),
    tenorMonths: z.string().regex(/^\d+$/, "Pilih lama kredit"),
    interestRatePct: z
      .string()
      .trim()
      .regex(/^\d{1,2}(\.\d{1,2})?$/, "Bunga tidak valid, contoh: 8 atau 8.5"),
  })
  .superRefine((v, ctx) => {
    const add = (path: keyof typeof v, message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    const birth = parseDate(v.birthDate);
    if (!birth) add("birthDate", "Tanggal lahir tidak valid");
    else if (birth.getTime() > Date.now()) add("birthDate", "Tanggal lahir tidak boleh di masa depan");
    else if (ageYears(birth) < MIN_AGE) add("birthDate", `Usia minimal ${MIN_AGE} tahun`);

    if (v.maritalStatus === "MARRIED") {
      if (v.spouseName.length < 2) add("spouseName", "Nama pasangan wajib diisi");
      if (!/^\d{16}$/.test(v.spouseNik)) add("spouseNik", "NIK pasangan harus 16 digit angka");
      else if (v.spouseNik === v.nik) add("spouseNik", "NIK pasangan tidak boleh sama dengan NIK konsumen");
    }

    const price = toNumber(v.vehiclePrice);
    const dp = toNumber(v.downPayment);
    if (!Number.isNaN(price) && price <= 0) add("vehiclePrice", "Harga kendaraan harus lebih dari 0");
    if (!Number.isNaN(price) && !Number.isNaN(dp) && price > 0) {
      if (dp >= price) add("downPayment", "Down payment harus kurang dari harga kendaraan");
      else if (dp * 100 < price * MIN_DP_PCT) add("downPayment", `Down payment minimal ${MIN_DP_PCT}% dari harga kendaraan`);
    }

    const tenor = toNumber(v.tenorMonths);
    if (!Number.isNaN(tenor) && !(TENORS as readonly number[]).includes(tenor)) {
      add("tenorMonths", "Lama kredit tidak valid");
    }

    const rate = Number(v.interestRatePct);
    if (/^\d{1,2}(\.\d{1,2})?$/.test(v.interestRatePct) && (rate <= 0 || rate > MAX_INTEREST_PCT)) {
      add("interestRatePct", `Bunga harus lebih dari 0 dan maksimal ${MAX_INTEREST_PCT}%`);
    }
  });

export type ApplicationFormValues = z.input<typeof applicationFormSchema>;

/** Hanya dipanggil setelah applicationFormSchema.safeParse sukses. */
export function toApplicationInput(
  v: z.output<typeof applicationFormSchema>,
): ApplicationInput {
  const married = v.maritalStatus === "MARRIED";
  return {
    fullName: v.fullName,
    nik: v.nik,
    birthDate: v.birthDate,
    maritalStatus: v.maritalStatus,
    spouseName: married ? v.spouseName : null,
    spouseNik: married ? v.spouseNik : null,
    dealerId: Number(v.dealerId),
    vehicleBrand: v.vehicleBrand,
    vehicleModel: v.vehicleModel,
    vehicleType: v.vehicleType,
    vehicleColor: v.vehicleColor,
    vehiclePrice: Number(v.vehiclePrice),
    insuranceType: v.insuranceType,
    downPayment: Number(v.downPayment),
    tenorMonths: Number(v.tenorMonths),
    interestRatePct: Number(v.interestRatePct),
  };
}

export const decisionSchema = z.object({
  applicationId: z.string().regex(/^\d+$/, "ID pengajuan tidak valid"),
  decision: z.enum(["APPROVED", "REJECTED"], {
    error: "Keputusan tidak valid",
  }),
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter").default(""),
});
