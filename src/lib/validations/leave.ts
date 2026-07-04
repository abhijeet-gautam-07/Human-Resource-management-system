import { z } from "zod";
import { LeaveType } from "@prisma/client";

const emptyToUndefined = (v: unknown) => (v === "" || v == null ? undefined : v);

// Employee's leave request (the "NEW" modal).
export const createLeaveSchema = z
  .object({
    leaveType: z.nativeEnum(LeaveType),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    remarks: z.string().trim().optional(),
    // Certificate/attachment, mainly for sick leave.
    attachmentUrl: z.preprocess(emptyToUndefined, z.string().url().optional()),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export const reviewLeaveSchema = z.object({
  requestId: z.string().cuid(),
  comment: z.string().trim().optional(),
});

export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;
