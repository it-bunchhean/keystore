"use client";

import { useId, useState, type FormEvent } from "react";
import { Bell, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { accountApi } from "@/lib/api/account";
import { ApiRequestError } from "@/lib/api/errors";
import type { NotificationPreferences } from "@/types";

interface NotificationFormProps {
  initialPreferences: NotificationPreferences;
}

type PreferenceRow = keyof NotificationPreferences;
type PreferenceChannel = keyof NotificationPreferences[PreferenceRow];

const ROWS: { key: PreferenceRow; title: string; description: string }[] = [
  {
    key: "discountAndNewDrops",
    title: "Discount and New Drops",
    description: "Exclusive discounts and the latest arrivals in fashion trends",
  },
  {
    key: "orderAndReturnUpdate",
    title: "Order and return Update",
    description: "Order status, delivery, and return processing",
  },
];

const CHANNELS: { key: PreferenceChannel; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "push", label: "Push" },
];

export function NotificationForm({ initialPreferences }: NotificationFormProps) {
  const baseId = useId();
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(initialPreferences);
  const [saving, setSaving] = useState(false);

  const toggle = (
    row: PreferenceRow,
    channel: PreferenceChannel,
    checked: boolean,
  ) => {
    setPreferences((current) => ({
      ...current,
      [row]: { ...current[row], [channel]: checked },
    }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const saved = await accountApi.updateNotificationPreferences(preferences);
      setPreferences(saved);
      toast.success("Notification preferences saved.");
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Couldn't save notification preferences. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} aria-busy={saving}>
      <div className="grid grid-cols-[1fr_48px_48px] items-center gap-x-2 border-b border-border pb-3 sm:grid-cols-[1fr_64px_64px]">
        <h2 className="text-sm font-semibold text-foreground sm:text-base">
          Notification type
        </h2>
        <span className="flex justify-center text-foreground">
          <Mail className="size-[18px]" aria-hidden="true" />
          <span className="sr-only">Email</span>
        </span>
        <span className="flex justify-center text-foreground">
          <Bell className="size-[18px]" aria-hidden="true" />
          <span className="sr-only">Push</span>
        </span>
      </div>

      <div className="divide-y divide-border">
        {ROWS.map((row) => (
          <div
            key={row.key}
            className="grid grid-cols-[1fr_48px_48px] items-center gap-x-2 py-5 sm:grid-cols-[1fr_64px_64px]"
          >
            <div className="pr-3">
              <p
                id={`${baseId}-${row.key}-title`}
                className="text-sm font-bold text-foreground"
              >
                {row.title}
              </p>
              <p
                id={`${baseId}-${row.key}-description`}
                className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm"
              >
                {row.description}
              </p>
            </div>

            {CHANNELS.map((channel) => {
              const checkboxId = `${baseId}-${row.key}-${channel.key}`;
              return (
                <div key={channel.key} className="flex justify-center">
                  <Label htmlFor={checkboxId} className="sr-only">
                    {`${row.title} – ${channel.label}`}
                  </Label>
                  <Checkbox
                    id={checkboxId}
                    checked={preferences[row.key][channel.key]}
                    onCheckedChange={(checked) =>
                      toggle(row.key, channel.key, checked === true)
                    }
                    disabled={saving}
                    aria-describedby={`${baseId}-${row.key}-description`}
                    className="size-[18px] rounded-[5px] border-muted-foreground/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <Button
          type="submit"
          variant="solid"
          disabled={saving}
          className="h-10 min-w-[112px] rounded-none bg-primary px-8 text-primary-foreground hover:bg-primary/90 hover:no-underline active:scale-[0.99]"
        >
          {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
          {saving ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
