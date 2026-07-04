"use client";

import { useState } from "react";
import { Avatar } from "@/components/shared/avatar";
import { PersonalForm } from "@/components/profile/personal-form";
import { PrivateInfoForm } from "@/components/profile/private-info-form";
import { Certifications } from "@/components/profile/certifications";
import { SalaryForm } from "@/components/profile/salary-form";
import type { EditableProfile } from "@/lib/employee/editable-mapper";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };
type TabKey = "personal" | "private" | "salary";

export function ProfileTabs({ employeeId, data, departments, branches, canEditJob, showSalaryTab }: { employeeId: string; data: EditableProfile; departments: Option[]; branches: Option[]; canEditJob: boolean; showSalaryTab: boolean }) {
  const [tab, setTab] = useState<TabKey>("personal");

  const tabs: { key: TabKey; label: string }[] = [
    { key: "personal", label: "Personal" },
    { key: "private", label: "Private Info" },
    ...(showSalaryTab ? [{ key: "salary" as const, label: "Salary Info" }] : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar src={data.header.profilePictureUrl} initials={data.header.initials} className="size-16" />
        <div>
          <h1 className="text-xl font-semibold">{data.header.fullName}</h1>
          {data.header.loginId && <p className="text-xs text-muted-foreground">Login ID: {data.header.loginId}</p>}
        </div>
      </div>

      <div className="flex gap-1 border-b">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn("-mb-px border-b-2 px-4 py-2 text-sm transition-colors", tab === t.key ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "personal" && <PersonalForm employeeId={employeeId} values={data.personal} departments={departments} branches={branches} canEditJob={canEditJob} />}

      {tab === "private" && (
        <div className="space-y-8">
          <PrivateInfoForm employeeId={employeeId} values={data.privateInfo} />
          <Certifications employeeId={employeeId} certifications={data.certifications} />
        </div>
      )}

      {tab === "salary" && showSalaryTab && <SalaryForm employeeId={employeeId} values={data.salary} />}
    </div>
  );
}
