"use client";

import { useActionState, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { createApplicationAction, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  INSURANCE_LABELS,
  INSURANCE_TYPES,
  MARITAL_LABELS,
  MARITAL_STATUSES,
  TENORS,
} from "@/lib/constants";
import { calculateInstallment } from "@/lib/loan";
import { formatRupiah } from "@/lib/format";
import type { Dealer } from "@/lib/types";

const initialState: FormState = null;

const DEFAULTS: Record<string, string> = {
  fullName: "",
  nik: "",
  birthDate: "",
  maritalStatus: "SINGLE",
  spouseName: "",
  spouseNik: "",
  dealerId: "",
  vehicleBrand: "",
  vehicleModel: "",
  vehicleType: "",
  vehicleColor: "",
  vehiclePrice: "",
  insuranceType: "ALL_RISK",
  downPayment: "",
  tenorMonths: "36",
  interestRatePct: "",
};

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">{children}</div>
      </CardContent>
    </Card>
  );
}

export function ApplicationForm({ dealers }: { dealers: Dealer[] }) {
  const [state, formAction, pending] = useActionState(createApplicationAction, initialState);
  const [values, setValues] = useState<Record<string, string>>(() => ({
    ...DEFAULTS,
    ...(state?.values ?? {}),
  }));

  const setValue = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const update =
    (key: string) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValue(key, event.target.value);
    };

  const error = (key: string) => state?.fieldErrors?.[key]?.[0];
  const married = values.maritalStatus === "MARRIED";

  const installment = calculateInstallment({
    vehiclePrice: Number(values.vehiclePrice),
    downPayment: Number(values.downPayment),
    tenorMonths: Number(values.tenorMonths),
    interestRatePct: Number(values.interestRatePct),
  });

  return (
    <form action={formAction} className="space-y-6">
      {state?.message ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <Section title="Data Konsumen">
        <Field label="Nama Lengkap" name="fullName" error={error("fullName")}>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            maxLength={100}
            value={values.fullName}
            onChange={update("fullName")}
          />
        </Field>

        <Field label="NIK" name="nik" error={error("nik")}>
          <Input
            id="nik"
            name="nik"
            type="text"
            inputMode="numeric"
            maxLength={16}
            value={values.nik}
            onChange={update("nik")}
          />
        </Field>

        <Field label="Tanggal Lahir" name="birthDate" error={error("birthDate")}>
          <Input
            id="birthDate"
            name="birthDate"
            type="date"
            value={values.birthDate}
            onChange={update("birthDate")}
          />
        </Field>

        <Field label="Status Perkawinan" name="maritalStatus" error={error("maritalStatus")}>
          <input type="hidden" name="maritalStatus" value={values.maritalStatus} />
          <Select
            value={values.maritalStatus}
            onValueChange={(value) => setValue("maritalStatus", value)}
          >
            <SelectTrigger id="maritalStatus" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MARITAL_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {MARITAL_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {married ? (
          <>
            <Field label="Nama Pasangan" name="spouseName" error={error("spouseName")}>
              <Input
                id="spouseName"
                name="spouseName"
                type="text"
                maxLength={100}
                value={values.spouseName}
                onChange={update("spouseName")}
              />
            </Field>

            <Field label="NIK Pasangan" name="spouseNik" error={error("spouseNik")}>
              <Input
                id="spouseNik"
                name="spouseNik"
                type="text"
                inputMode="numeric"
                maxLength={16}
                value={values.spouseNik}
                onChange={update("spouseNik")}
              />
            </Field>
          </>
        ) : null}
      </Section>

      <Section title="Data Kendaraan">
        <Field label="Dealer" name="dealerId" error={error("dealerId")}>
          <input type="hidden" name="dealerId" value={values.dealerId} />
          <Select
            value={values.dealerId}
            onValueChange={(value) => setValue("dealerId", value)}
          >
            <SelectTrigger id="dealerId" className="w-full">
              <SelectValue placeholder="Pilih dealer" />
            </SelectTrigger>
            <SelectContent>
              {dealers.map((dealer) => (
                <SelectItem key={dealer.dealer_id} value={String(dealer.dealer_id)}>
                  {dealer.dealer_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Merk Kendaraan" name="vehicleBrand" error={error("vehicleBrand")}>
          <Input
            id="vehicleBrand"
            name="vehicleBrand"
            type="text"
            maxLength={50}
            value={values.vehicleBrand}
            onChange={update("vehicleBrand")}
          />
        </Field>

        <Field label="Model Kendaraan" name="vehicleModel" error={error("vehicleModel")}>
          <Input
            id="vehicleModel"
            name="vehicleModel"
            type="text"
            maxLength={50}
            value={values.vehicleModel}
            onChange={update("vehicleModel")}
          />
        </Field>

        <Field label="Tipe Kendaraan" name="vehicleType" error={error("vehicleType")}>
          <Input
            id="vehicleType"
            name="vehicleType"
            type="text"
            maxLength={50}
            value={values.vehicleType}
            onChange={update("vehicleType")}
          />
        </Field>

        <Field label="Warna Kendaraan" name="vehicleColor" error={error("vehicleColor")}>
          <Input
            id="vehicleColor"
            name="vehicleColor"
            type="text"
            maxLength={50}
            value={values.vehicleColor}
            onChange={update("vehicleColor")}
          />
        </Field>

        <Field label="Harga Kendaraan (Rp)" name="vehiclePrice" error={error("vehiclePrice")}>
          <Input
            id="vehiclePrice"
            name="vehiclePrice"
            type="text"
            inputMode="numeric"
            value={values.vehiclePrice}
            onChange={update("vehiclePrice")}
          />
        </Field>
      </Section>

      <Section title="Data Pinjaman">
        <Field label="Asuransi" name="insuranceType" error={error("insuranceType")}>
          <input type="hidden" name="insuranceType" value={values.insuranceType} />
          <Select
            value={values.insuranceType}
            onValueChange={(value) => setValue("insuranceType", value)}
          >
            <SelectTrigger id="insuranceType" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INSURANCE_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {INSURANCE_LABELS[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Down Payment (Rp)" name="downPayment" error={error("downPayment")}>
          <Input
            id="downPayment"
            name="downPayment"
            type="text"
            inputMode="numeric"
            value={values.downPayment}
            onChange={update("downPayment")}
          />
        </Field>

        <Field label="Lama Kredit (Bulan)" name="tenorMonths" error={error("tenorMonths")}>
          <input type="hidden" name="tenorMonths" value={values.tenorMonths} />
          <Select
            value={values.tenorMonths}
            onValueChange={(value) => setValue("tenorMonths", value)}
          >
            <SelectTrigger id="tenorMonths" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TENORS.map((tenor) => (
                <SelectItem key={tenor} value={String(tenor)}>
                  {tenor} bulan
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field
          label="Bunga Flat per Tahun (%)"
          name="interestRatePct"
          error={error("interestRatePct")}
        >
          <Input
            id="interestRatePct"
            name="interestRatePct"
            type="text"
            inputMode="decimal"
            value={values.interestRatePct}
            onChange={update("interestRatePct")}
          />
        </Field>

        <Field label="Angsuran per Bulan" name="installmentPreview">
          <Input
            id="installmentPreview"
            type="text"
            readOnly
            value={installment === null ? "-" : formatRupiah(installment)}
            className="bg-muted"
          />
        </Field>
      </Section>

      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan Pengajuan"}
      </Button>
    </form>
  );
}
