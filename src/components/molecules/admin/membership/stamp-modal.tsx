"use client";

import { useState } from "react";
import { Gift, PawPrint } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import { useOwnerStampsQuery } from "@/src/services/query/admin/grooming-stamps/stamps";
import {
  useCreateManualStampMutation,
  useMarkRewardUsedMutation,
  useVoidStampMutation,
} from "@/src/services/mutation/admin/grooming-stamps/stamps";
import type { IAdminStampItem } from "@/src/interfaces/admin/grooming-stamps/stamps";
import { formatShortDate } from "@/src/utils/common/date";
import { lastValidDay } from "@/src/utils/member/stamps";
import StampAddForm, { AddStampValues, toStampRequest } from "./stamp-add-form";
import StampConfirmPanel, { StampAction } from "./stamp-confirm-panel";

interface StampModalProps {
  open: boolean;
  userId: string | undefined;
  memberName: string;
  onOpenChange: (open: boolean) => void;
}

const StampRow = ({
  stamp,
  onVoid,
}: {
  stamp: IAdminStampItem;
  onVoid: (stamp: IAdminStampItem) => void;
}) => (
  <li className="flex items-start justify-between gap-3 py-2.5">
    <div className={`grid gap-0.5 ${stamp.voided_at ? "opacity-60" : ""}`}>
      <span className="text-sm font-medium text-[#1A1A1A]">
        {formatShortDate(stamp.earned_at)}
        <span className="ml-2 rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#4B5563]">
          {stamp.source === "MANUAL" ? "Manual" : "Record"}
        </span>
        {stamp.voided_at && (
          <span className="ml-2 rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-medium text-[#B91C1C]">
            Voided {formatShortDate(stamp.voided_at)}
          </span>
        )}
      </span>
      {stamp.note && <span className="text-xs text-[#6B7280]">{stamp.note}</span>}
    </div>
    {!stamp.voided_at && (
      <BaseButton
        type="button"
        variant="outline"
        className="h-8 shrink-0 px-3 text-xs"
        onClick={() => onVoid(stamp)}
      >
        Void
      </BaseButton>
    )}
  </li>
);

// One owner's stamp card: the stamps, the one-time reward and the manual actions
const StampModal = ({ open, userId, memberName, onOpenChange }: StampModalProps) => {
  const [action, setAction] = useState<StampAction | null>(null);
  const { data, isLoading, isError, error } = useOwnerStampsQuery(open ? userId : undefined);
  const createStamp = useCreateManualStampMutation();
  const voidStamp = useVoidStampMutation();
  const markUsed = useMarkRewardUsedMutation();

  const close = (next: boolean) => {
    if (!next) setAction(null);
    onOpenChange(next);
  };

  // Failures are toasted by the global MutationCache handler (app/providers.tsx)
  const handleAdd = async (values: AddStampValues): Promise<boolean> => {
    if (!userId) return false;
    // Built outside the try: a bad date must not vanish into the empty catch below
    const request = toStampRequest(values);
    try {
      await createStamp.mutateAsync({ userId, ...request });
      return true;
    } catch {
      return false;
    }
  };

  const handleConfirm = async (note?: string) => {
    if (!action || !data) return;
    try {
      if (action.type === "void" && note) {
        await voidStamp.mutateAsync({ id: action.stampId, body: { note } });
      }
      if (action.type === "use" && data.reward) {
        await markUsed.mutateAsync(data.reward.redemption_id);
      }
      setAction(null);
    } catch {}
  };

  const reward = data?.reward ?? null;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <DialogHeader className="flex-row items-start gap-3 p-6 pb-4 pr-12">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#d6c3a5]/30 text-[#5C4A2A]">
            <PawPrint aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="grid gap-1">
            <DialogTitle className="text-lg font-semibold text-[#1A1A1A]">
              Grooming Stamps
            </DialogTitle>
            <DialogDescription>
              Stamp card of{" "}
              <strong className="font-medium text-[#1A1A1A]">{memberName}</strong>.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="grid gap-5 px-6 pb-6">
          {isLoading && <p className="text-sm text-[#6B7280]">Loading stamps…</p>}
          {isError && (
            <p role="alert" className="text-sm text-[#B91C1C]">
              {error.message || "Could not load the stamp card."}
            </p>
          )}

          {data && action && (
            <StampConfirmPanel
              action={action}
              onConfirm={handleConfirm}
              onCancel={() => setAction(null)}
            />
          )}

          {data && (
            <div className={action ? "hidden" : "grid gap-5"}>
              <div className="flex items-center justify-between rounded-xl bg-[#F9FAFB] p-4">
                <div>
                  <p className="text-2xl font-bold text-[#1A1A1A]">
                    {data.count}/{data.target}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {data.window
                      ? `Membership year ${data.cycle}, until ${formatShortDate(lastValidDay(data.window.end))}`
                      : "No membership"}
                  </p>
                </div>
                {reward ? (
                  <div className="text-right">
                    <p className="flex items-center justify-end gap-1.5 text-sm font-semibold text-[#047857]">
                      <Gift aria-hidden="true" className="h-4 w-4" />
                      {reward.status === "USED"
                        ? "Free grooming used"
                        : reward.status === "EXPIRED"
                          ? "Free grooming expired"
                          : "Free grooming ready"}
                    </p>
                    <p className="text-sm font-bold tracking-wider text-[#1A1A1A]">{reward.code}</p>
                    {reward.expires_at && reward.status !== "USED" && (
                      <p className="text-xs text-[#6B7280]">
                        Redeem before {formatShortDate(reward.expires_at)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#6B7280]">Free grooming not earned yet</p>
                )}
              </div>

              {reward?.status === "ACTIVE" && (
                <BaseButton
                  type="button"
                  className="h-10 w-fit px-5"
                  onClick={() => setAction({ type: "use", code: reward.code })}
                >
                  Mark voucher as used
                </BaseButton>
              )}

              <section aria-label="Stamps">
                {data.stamps.length === 0 ? (
                  <p className="text-sm text-[#6B7280]">No stamps yet.</p>
                ) : (
                  <ul className="divide-y divide-[#E5E7EB]">
                    {data.stamps.map((stamp) => (
                      <StampRow
                        key={stamp.id}
                        stamp={stamp}
                        onVoid={(item) =>
                          setAction({
                            type: "void",
                            stampId: item.id,
                            stampDate: formatShortDate(item.earned_at),
                          })
                        }
                      />
                    ))}
                  </ul>
                )}
              </section>

              <StampAddForm onSubmit={handleAdd} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StampModal;
