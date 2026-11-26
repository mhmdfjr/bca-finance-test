import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusTabs } from "@/components/StatusTabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listApplications } from "@/lib/applications";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { formatDate, formatRupiah } from "@/lib/format";
import { getRole } from "@/lib/role";
import type { ApplicationStatus } from "@/lib/types";

export const instant = false;

function parseStatus(value?: string | string[]): ApplicationStatus | undefined {
  const single = Array.isArray(value) ? value[0] : value;
  return (APPLICATION_STATUSES as readonly string[]).includes(single ?? "")
    ? (single as ApplicationStatus)
    : undefined;
}

export default async function Page({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const status = parseStatus(params.status);
  const role = await getRole();
  const applications = await listApplications(status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">Daftar Pengajuan</h1>
        {role === "MARKETING" ? (
          <Button asChild>
            <Link href="/applications/new">Pengajuan Baru</Link>
          </Button>
        ) : null}
      </div>

      <StatusTabs current={status} />

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Belum ada pengajuan
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Pengajuan</CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">No Pengajuan</TableHead>
                  <TableHead>Konsumen</TableHead>
                  <TableHead>Dealer</TableHead>
                  <TableHead>Kendaraan</TableHead>
                  <TableHead className="text-right">Angsuran/Bulan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="pr-6 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.application_id}>
                    <TableCell className="pl-6 font-medium">
                      {application.application_no}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{application.customers.full_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {application.customers.nik}
                      </div>
                    </TableCell>
                    <TableCell>{application.dealers.dealer_name}</TableCell>
                    <TableCell>
                      {application.vehicle_brand} {application.vehicle_model}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatRupiah(application.monthly_installment)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={application.status} />
                    </TableCell>
                    <TableCell>{formatDate(application.created_at)}</TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/applications/${application.application_id}`}>
                          Detail
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
