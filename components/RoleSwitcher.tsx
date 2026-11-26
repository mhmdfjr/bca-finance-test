"use client";

import { useState } from "react";
import { setRoleAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABELS, ROLES } from "@/lib/constants";
import type { Role } from "@/lib/types";

export function RoleSwitcher({ role }: { role: Role }) {
  const [value, setValue] = useState<Role>(role);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Role</span>
      <Select value={value} onValueChange={(next) => setValue(next as Role)}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLES.map((option) => (
            <SelectItem key={option} value={option}>
              {ROLE_LABELS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <form action={setRoleAction}>
        <input type="hidden" name="role" value={value} />
        <Button type="submit" variant="outline" size="sm">
          Ganti
        </Button>
      </form>
    </div>
  );
}
