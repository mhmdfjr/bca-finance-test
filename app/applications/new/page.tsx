import Link from "next/link";
import { ApplicationForm } from "@/components/ApplicationForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listDealers } from "@/lib/applications";
import { getRole } from "@/lib/role";

export const instant = false;

export default async function NewApplicationPage() {
  const role = await getRole();

  if (role !== "MARKETING") {
    return (
      <Card>
        <CardContent className="space-y-4 py-12 text-center">
          <p className="text-muted-foreground">
            Hanya Marketing yang dapat membuat pengajuan
          </p>
          <Button asChild variant="outline">
            <Link href="/">Kembali ke Daftar Pengajuan</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const dealers = await listDealers();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Pengajuan Baru</h1>
      <ApplicationForm dealers={dealers} />
    </div>
  );
}
