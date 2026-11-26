"use client";

import { useActionState } from "react";
import { decideApplicationAction, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: FormState = null;

export function DecisionForm({ applicationId }: { applicationId: number }) {
  const [state, formAction, pending] = useActionState(decideApplicationAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="applicationId" value={applicationId} />

      {state?.message ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="note">Catatan</Label>
        <Textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          placeholder="Wajib diisi jika menolak"
        />
      </div>

      <div className="flex gap-2">
        <Button
          type="submit"
          name="decision"
          value="APPROVED"
          disabled={pending}
          className="bg-green-600 text-white hover:bg-green-700"
        >
          Setujui
        </Button>
        <Button
          type="submit"
          name="decision"
          value="REJECTED"
          variant="destructive"
          disabled={pending}
        >
          Tolak
        </Button>
      </div>
    </form>
  );
}
