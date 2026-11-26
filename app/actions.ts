"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { MIN_REJECT_NOTE_LENGTH, ROLES } from "@/lib/constants";
import { getRole, ROLE_COOKIE } from "@/lib/role";
import {
  applicationFormSchema,
  decisionSchema,
  toApplicationInput,
} from "@/lib/validation";
import { calculateInstallment } from "@/lib/loan";
import { createApplication, decideApplication } from "@/lib/applications";

export type FormState =
  | null
  | {
      message?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      values?: Record<string, string>;
    };

export async function setRoleAction(formData: FormData): Promise<void> {
  const value = formData.get("role");
  if (typeof value !== "string" || !(ROLES as readonly string[]).includes(value)) {
    return;
  }

  const store = await cookies();
  store.set(ROLE_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  revalidatePath("/", "layout");
}

export async function createApplicationAction(
  prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const role = await getRole();
  if (role !== "MARKETING") {
    return { message: "Hanya Marketing yang dapat membuat pengajuan" };
  }

  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      values[key] = value;
    }
  }

  const parsed = applicationFormSchema.safeParse(values);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, values };
  }

  const input = toApplicationInput(parsed.data);
  const installment = calculateInstallment({
    vehiclePrice: input.vehiclePrice,
    downPayment: input.downPayment,
    tenorMonths: input.tenorMonths,
    interestRatePct: input.interestRatePct,
  });
  if (installment === null) {
    return { message: "Perhitungan angsuran gagal, periksa data pinjaman", values };
  }

  const result = await createApplication(input, installment);
  if (!result.ok) {
    return { message: result.message, values };
  }

  revalidatePath("/");
  redirect(`/applications/${result.data.applicationId}`);
}

export async function decideApplicationAction(
  prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const role = await getRole();
  if (role !== "APPROVER") {
    return { message: "Hanya Atasan Marketing yang dapat memutuskan pengajuan" };
  }

  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      values[key] = value;
    }
  }

  const parsed = decisionSchema.safeParse(values);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Keputusan tidak valid";
    return { message: first };
  }

  const { applicationId, decision, note } = parsed.data;
  if (decision === "REJECTED" && note.length < MIN_REJECT_NOTE_LENGTH) {
    return { message: "Catatan penolakan wajib diisi (minimal 5 karakter)" };
  }

  const result = await decideApplication(Number(applicationId), decision, note);
  if (!result.ok) {
    return { message: result.message };
  }

  revalidatePath("/");
  revalidatePath(`/applications/${applicationId}`);
  return null;
}
