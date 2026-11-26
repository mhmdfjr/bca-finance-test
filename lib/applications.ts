import "server-only";
import { getSupabase } from "./supabase";
import type {
  ApplicationDetail,
  ApplicationInput,
  ApplicationListItem,
  ApplicationStatus,
  Dealer,
  Result,
} from "./types";

export async function listDealers(): Promise<Dealer[]> {
  try {
    const { data, error } = await getSupabase()
      .from("dealers")
      .select("dealer_id, dealer_name")
      .eq("is_active", true)
      .order("dealer_name", { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }
    return (data ?? []) as Dealer[];
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function listApplications(
  status?: ApplicationStatus,
): Promise<ApplicationListItem[]> {
  try {
    let builder = getSupabase()
      .from("applications")
      .select(
        "application_id, application_no, vehicle_brand, vehicle_model, monthly_installment, status, created_at, customers(full_name, nik), dealers(dealer_name)",
      );

    if (status) {
      builder = builder.eq("status", status);
    }

    const { data, error } = await builder.order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return [];
    }
    return (data ?? []) as unknown as ApplicationListItem[];
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getApplication(id: number): Promise<ApplicationDetail | null> {
  try {
    const { data, error } = await getSupabase()
      .from("applications")
      .select(
        "application_id, application_no, vehicle_brand, vehicle_model, vehicle_type, vehicle_color, vehicle_price, monthly_installment, status, created_at, insurance_type, down_payment, tenor_months, interest_rate_pct, decision_note, decided_at, customers(full_name, nik, birth_date, marital_status, spouse_name, spouse_nik), dealers(dealer_name)",
      )
      .eq("application_id", id)
      .maybeSingle();

    if (error) {
      console.error(error);
      return null;
    }
    return (data as unknown as ApplicationDetail) ?? null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function createApplication(
  input: ApplicationInput,
  installment: number,
): Promise<Result<{ applicationId: number }>> {
  try {
    const supabase = getSupabase();

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .upsert(
        {
          nik: input.nik,
          full_name: input.fullName,
          birth_date: input.birthDate,
          marital_status: input.maritalStatus,
          spouse_name: input.spouseName,
          spouse_nik: input.spouseNik,
        },
        { onConflict: "nik" },
      )
      .select("customer_id")
      .single();

    if (customerError) {
      console.error(customerError);
      return { ok: false, message: "Gagal menyimpan data konsumen, coba lagi" };
    }
    if (!customer) {
      return { ok: false, message: "Gagal menyimpan data konsumen, coba lagi" };
    }

    const { data: application, error: applicationError } = await supabase
      .from("applications")
      .insert({
        customer_id: customer.customer_id,
        dealer_id: input.dealerId,
        vehicle_brand: input.vehicleBrand,
        vehicle_model: input.vehicleModel,
        vehicle_type: input.vehicleType,
        vehicle_color: input.vehicleColor,
        vehicle_price: input.vehiclePrice,
        insurance_type: input.insuranceType,
        down_payment: input.downPayment,
        tenor_months: input.tenorMonths,
        interest_rate_pct: input.interestRatePct,
        monthly_installment: installment,
      })
      .select("application_id")
      .single();

    if (applicationError) {
      if (applicationError.code === "23505") {
        return { ok: false, message: "Konsumen ini masih memiliki pengajuan yang menunggu approval" };
      }
      if (applicationError.code === "23503") {
        return { ok: false, message: "Dealer tidak valid" };
      }
      console.error(applicationError);
      return { ok: false, message: "Gagal menyimpan pengajuan, coba lagi" };
    }
    if (!application) {
      return { ok: false, message: "Gagal menyimpan pengajuan, coba lagi" };
    }

    return { ok: true, data: { applicationId: application.application_id } };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Gagal menyimpan pengajuan, coba lagi" };
  }
}

export async function decideApplication(
  id: number,
  decision: "APPROVED" | "REJECTED",
  note: string,
): Promise<Result<null>> {
  try {
    const { data, error } = await getSupabase()
      .from("applications")
      .update({
        status: decision,
        decision_note: note || null,
        decided_at: new Date().toISOString(),
      })
      .eq("application_id", id)
      .eq("status", "SUBMITTED")
      .select("application_id")
      .maybeSingle();

    if (error) {
      console.error(error);
      return { ok: false, message: "Gagal menyimpan keputusan, coba lagi" };
    }
    if (!data) {
      return { ok: false, message: "Pengajuan tidak ditemukan atau sudah diputuskan" };
    }

    return { ok: true, data: null };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Gagal menyimpan keputusan, coba lagi" };
  }
}
