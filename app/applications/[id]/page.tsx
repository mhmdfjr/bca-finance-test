import { notFound } from "next/navigation";
import { DecisionForm } from "@/components/DecisionForm";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getApplication } from "@/lib/applications";
import { INSURANCE_LABELS, MARITAL_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { getRole } from "@/lib/role";

export const instant = false;

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}

export default async function ApplicationDetailPage({
  params,
}: PageProps<"/applications/[id]">) {
  const { id } = await params;
  const applicationId = Number(id);

  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    notFound();
  }

  const application = await getApplication(applicationId);
  if (!application) {
    notFound();
  }

  const role = await getRole();
  const { customers } = application;
  const married = customers.marital_status === "MARRIED";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{application.application_no}</p>
          <h1 className="text-2xl font-semibold">{customers.full_name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={application.status} />
          <span className="text-sm text-muted-foreground">
            {formatDate(application.created_at)}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Data Konsumen</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem label="Nama Lengkap" value={customers.full_name} />
              <DetailItem label="NIK" value={customers.nik} />
              <DetailItem label="Tanggal Lahir" value={formatDate(customers.birth_date)} />
              <DetailItem
                label="Status Perkawinan"
                value={MARITAL_LABELS[customers.marital_status]}
              />
              {married ? (
                <>
                  <DetailItem label="Nama Pasangan" value={customers.spouse_name ?? "-"} />
                  <DetailItem label="NIK Pasangan" value={customers.spouse_nik ?? "-"} />
                </>
              ) : null}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data Kendaraan</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailItem label="Dealer" value={application.dealers.dealer_name} />
              <DetailItem label="Merk" value={application.vehicle_brand} />
              <DetailItem label="Model" value={application.vehicle_model} />
              <DetailItem label="Tipe" value={application.vehicle_type} />
              <DetailItem label="Warna" value={application.vehicle_color} />
              <DetailItem
                label="Harga Kendaraan"
                value={formatRupiah(application.vehicle_price)}
              />
            </dl>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Data Pinjaman</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem
                label="Asuransi"
                value={INSURANCE_LABELS[application.insurance_type]}
              />
              <DetailItem
                label="Down Payment"
                value={formatRupiah(application.down_payment)}
              />
              <DetailItem label="Lama Kredit" value={`${application.tenor_months} bulan`} />
              <DetailItem
                label="Bunga Flat per Tahun"
                value={`${application.interest_rate_pct}%`}
              />
              <DetailItem
                label="Angsuran per Bulan"
                value={formatRupiah(application.monthly_installment)}
              />
            </dl>
          </CardContent>
        </Card>

        {role === "APPROVER" && application.status === "SUBMITTED" ? (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Keputusan</CardTitle>
            </CardHeader>
            <CardContent>
              <DecisionForm applicationId={application.application_id} />
            </CardContent>
          </Card>
        ) : null}

        {application.status !== "SUBMITTED" ? (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Keputusan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailItem
                  label="Status"
                  value={
                    application.status === "APPROVED" ? "Disetujui" : "Ditolak"
                  }
                />
                <DetailItem
                  label="Waktu Keputusan"
                  value={
                    application.decided_at
                      ? formatDateTime(application.decided_at)
                      : "-"
                  }
                />
              </dl>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Catatan
                </p>
                <p className="text-sm">{application.decision_note ?? "-"}</p>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
