"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Loader2, Megaphone, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BaseButton } from "@/src/components/atoms/button";
import { BaseInput } from "@/src/components/atoms/input";
import { cn } from "@/lib/utils";
import SearchableSelect from "../../global/searchable-select";
import { usePetOwnerOptionsQuery } from "@/src/services/query/admin/pets/list";
import { ICreateNotificationRequest } from "@/src/interfaces/admin/notifications/list";
import { localInputToIso, nowDateTimeLocal } from "@/src/utils/medical/datetime";

const MAX_TITLE_LENGTH = 150;
const MAX_MESSAGE_LENGTH = 1000;
const MAX_SELECTED_RECIPIENTS = 1000;

interface Recipient {
  id: string;
  label: string;
}

const notificationFormSchema = yup.object({
  title: yup
    .string()
    .trim()
    .required("Title is required")
    .max(MAX_TITLE_LENGTH, `Title must be at most ${MAX_TITLE_LENGTH} characters`),
  message: yup
    .string()
    .trim()
    .required("Message is required")
    .max(
      MAX_MESSAGE_LENGTH,
      `Message must be at most ${MAX_MESSAGE_LENGTH} characters`,
    ),
  send_mode: yup.string().oneOf(["NOW", "SCHEDULE"]).required(),
  scheduled_at: yup.string().when("send_mode", {
    is: "SCHEDULE",
    then: (schema) =>
      schema
        .required("Date and time is required")
        .test(
          "in-future",
          "Schedule must be in the future",
          (value) => !!value && new Date(value).getTime() > Date.now(),
        ),
    otherwise: (schema) => schema,
  }),
  recipient_mode: yup.string().oneOf(["SELECTED", "ALL"]).required(),
  recipients: yup
    .array()
    .of(yup.object({ id: yup.string().required(), label: yup.string().required() }))
    .when("recipient_mode", {
      is: "SELECTED",
      then: (schema) =>
        schema
          .min(1, "Select at least one recipient")
          .max(
            MAX_SELECTED_RECIPIENTS,
            `At most ${MAX_SELECTED_RECIPIENTS} recipients`,
          ),
    })
    .default([]),
});

export type NotificationFormValues = yup.InferType<typeof notificationFormSchema>;

const emptyValues = (): NotificationFormValues => ({
  title: "",
  message: "",
  send_mode: "NOW",
  scheduled_at: nowDateTimeLocal(),
  recipient_mode: "SELECTED",
  recipients: [],
});

/** Maps the form to the API body. "Send now" sends the current time, as the API expects. */
export const toCreateNotificationRequest = (
  values: NotificationFormValues,
): ICreateNotificationRequest => {
  const base = {
    title: values.title.trim(),
    message: values.message.trim(),
    scheduled_at:
      values.send_mode === "NOW"
        ? new Date().toISOString()
        : localInputToIso(values.scheduled_at ?? ""),
  };

  if (values.recipient_mode === "ALL") {
    return { ...base, recipient_mode: "ALL" };
  }
  return {
    ...base,
    recipient_mode: "SELECTED",
    userIds: (values.recipients ?? []).map((recipient) => recipient.id),
  };
};

const inputClass = (hasError: boolean) =>
  cn(
    "h-11 rounded-lg border-[#D1D5DB] text-sm text-[#1A1A1A]",
    hasError && "border-[#DC2626] focus-visible:ring-[#DC2626]/20",
  );

const textareaClass = (hasError: boolean) =>
  cn(
    "min-h-28 w-full resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:ring-2",
    hasError
      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
      : "border-[#D1D5DB] focus:border-[#1A1A1A] focus:ring-[#d6c3a5]/50",
  );

interface ChoiceProps<T extends string> {
  name: string;
  value: T;
  current: T;
  label: string;
  onSelect: (value: T) => void;
}

const Choice = <T extends string>({
  name,
  value,
  current,
  label,
  onSelect,
}: ChoiceProps<T>) => (
  <label
    className={cn(
      "flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm transition-colors",
      current === value
        ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
        : "border-[#D1D5DB] text-[#374151] hover:bg-[#F9FAFB]",
    )}
  >
    <input
      type="radio"
      name={name}
      value={value}
      checked={current === value}
      onChange={() => onSelect(value)}
      className="sr-only"
    />
    {label}
  </label>
);

const ErrorText = ({ message }: { message?: string }) =>
  message ? <p className="text-xs text-[#B91C1C]">{message}</p> : null;

interface Props {
  open: boolean;
  onSubmit: (values: ICreateNotificationRequest) => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
}

const CreateNotificationModal = ({ open, onSubmit, onOpenChange }: Props) => {
  const [ownerSearch, setOwnerSearch] = useState("");
  // Bumped after each pick so the picker resets and can be used again
  const [pickerKey, setPickerKey] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NotificationFormValues>({
    resolver: yupResolver(notificationFormSchema),
    mode: "onTouched",
    defaultValues: emptyValues(),
  });

  const sendMode = useWatch({ control, name: "send_mode" });
  const recipientMode = useWatch({ control, name: "recipient_mode" });
  const messageLength = useWatch({ control, name: "message" })?.length ?? 0;

  const owners = usePetOwnerOptionsQuery(ownerSearch);

  useEffect(() => {
    if (open) {
      reset(emptyValues());
    }
  }, [open, reset]);

  const submit = async (values: NotificationFormValues) => {
    await onSubmit(toCreateNotificationRequest(values));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-xl">
        <form onSubmit={handleSubmit(submit)} noValidate>
          <DialogHeader className="flex-row items-start gap-3 p-6 pb-4 pr-12">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#d6c3a5]/30 text-[#5C4A2A]">
              <Megaphone aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="grid gap-1">
              <DialogTitle className="text-lg font-semibold text-[#1A1A1A]">
                New Notification
              </DialogTitle>
              <DialogDescription>
                Write a message for customers. It appears in their notification
                list at the time you choose.
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid gap-5 px-6 py-4">
            <div className="grid gap-1.5">
              <label htmlFor="title" className="text-sm font-medium text-[#374151]">
                Title <span className="text-[#DC2626]">*</span>
              </label>
              <BaseInput
                id="title"
                maxLength={MAX_TITLE_LENGTH}
                placeholder="Clinic closed on public holiday"
                aria-invalid={!!errors.title}
                className={inputClass(!!errors.title)}
                {...register("title")}
              />
              <ErrorText message={errors.title?.message} />
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="message" className="text-sm font-medium text-[#374151]">
                Message <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="message"
                rows={4}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Write the message customers will read"
                aria-invalid={!!errors.message}
                className={textareaClass(!!errors.message)}
                {...register("message")}
              />
              <div className="flex justify-between">
                <ErrorText message={errors.message?.message} />
                <span className="ml-auto text-xs text-[#9CA3AF]">
                  {messageLength}/{MAX_MESSAGE_LENGTH}
                </span>
              </div>
            </div>

            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium text-[#374151]">
                When to send
              </legend>
              <Controller
                name="send_mode"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    <Choice
                      name="send_mode"
                      value="NOW"
                      current={field.value as "NOW" | "SCHEDULE"}
                      label="Send now"
                      onSelect={field.onChange}
                    />
                    <Choice
                      name="send_mode"
                      value="SCHEDULE"
                      current={field.value as "NOW" | "SCHEDULE"}
                      label="Schedule"
                      onSelect={field.onChange}
                    />
                  </div>
                )}
              />
              {sendMode === "SCHEDULE" && (
                <div className="grid gap-1.5">
                  <BaseInput
                    id="scheduled_at"
                    type="datetime-local"
                    min={nowDateTimeLocal()}
                    aria-label="Scheduled date and time"
                    aria-invalid={!!errors.scheduled_at}
                    className={inputClass(!!errors.scheduled_at)}
                    {...register("scheduled_at")}
                  />
                  <ErrorText message={errors.scheduled_at?.message} />
                </div>
              )}
            </fieldset>

            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium text-[#374151]">
                Recipients
              </legend>
              <Controller
                name="recipient_mode"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    <Choice
                      name="recipient_mode"
                      value="SELECTED"
                      current={field.value as "SELECTED" | "ALL"}
                      label="Selected customers"
                      onSelect={field.onChange}
                    />
                    <Choice
                      name="recipient_mode"
                      value="ALL"
                      current={field.value as "SELECTED" | "ALL"}
                      label="All customers"
                      onSelect={field.onChange}
                    />
                  </div>
                )}
              />

              {recipientMode === "ALL" && (
                <p className="rounded-lg bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]">
                  This will be sent to every customer.
                </p>
              )}

              {recipientMode === "SELECTED" && (
                <Controller
                  name="recipients"
                  control={control}
                  render={({ field }) => {
                    const selected = (field.value ?? []) as Recipient[];
                    const add = (id: string) => {
                      const option = (owners.data ?? []).find((o) => o.id === id);
                      if (!option || selected.some((r) => r.id === id)) return;
                      field.onChange([...selected, option]);
                      setPickerKey((key) => key + 1);
                    };

                    return (
                      <div className="grid gap-2">
                        <SearchableSelect
                          key={pickerKey}
                          value=""
                          onChange={add}
                          options={(owners.data ?? [])
                            .filter((o) => !selected.some((r) => r.id === o.id))
                            .map((o) => ({ value: o.id, label: o.label }))}
                          onSearchChange={setOwnerSearch}
                          isLoading={owners.isLoading}
                          hasError={!!errors.recipients}
                          placeholder="Add a customer…"
                          searchPlaceholder="Search customer by name…"
                          emptyText="No customers found"
                        />
                        {selected.length > 0 && (
                          <ul className="flex flex-wrap gap-2">
                            {selected.map((recipient) => (
                              <li
                                key={recipient.id}
                                className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] py-1 pl-3 pr-1.5 text-xs text-[#374151]"
                              >
                                {recipient.label}
                                <button
                                  type="button"
                                  aria-label={`Remove ${recipient.label}`}
                                  onClick={() =>
                                    field.onChange(
                                      selected.filter((r) => r.id !== recipient.id),
                                    )
                                  }
                                  className="rounded-full p-0.5 hover:bg-[#E5E7EB]"
                                >
                                  <X aria-hidden="true" className="h-3 w-3" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <ErrorText
                          message={
                            (errors.recipients as { message?: string } | undefined)
                              ?.message
                          }
                        />
                      </div>
                    );
                  }}
                />
              )}
            </fieldset>
          </div>

          <DialogFooter className="mx-0 mb-0 mt-2 gap-2 rounded-b-xl px-6 py-4 sm:gap-2">
            <BaseButton
              type="button"
              variant="outline"
              className="h-10 px-5"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </BaseButton>
            <BaseButton
              type="submit"
              className="h-10 min-w-36 px-5"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 motion-safe:animate-spin"
                  />
                  Sending…
                </>
              ) : sendMode === "NOW" ? (
                "Send notification"
              ) : (
                "Schedule notification"
              )}
            </BaseButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateNotificationModal;
