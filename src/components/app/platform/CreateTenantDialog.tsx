"use client";

/**
 * CreateTenantDialog — onboard a new cooperative society.
 *
 * POST /platform/tenants/ creates the tenant together with default branding
 * and settings. On success we jump straight to the detail screen so the
 * platform admin can finish configuration.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "@/lib/action-feedback";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { NmDialog } from "@/components/app/shared/NmDialog";
import {
  NmField,
  NmInput,
  NmTextarea,
  NmSelect,
  NmErrorBanner,
} from "@/components/app/shared/NmField";
import { createTenant } from "@/lib/api/tenants";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";

const schema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Enter a society code")
    .max(50, "Code is too long")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only"),
  name: z.string().trim().min(2, "Enter the society name"),
  cooperative_type: z.enum(["academic", "workplace", "community", "savings_credit", "housing", "agricultural", "multipurpose", "other"]),
  institution_name: z.string().trim().optional(),
  description: z.string().trim().optional(),
  primary_contact_email: z
    .string()
    .trim()
    .min(1, "Enter a contact email")
    .email("Enter a valid email address"),
  primary_contact_phone: z
    .string()
    .trim()
    .max(32, "Phone number is too long — use international format like +234 801 234 5678.")
    .optional(),
  address: z.string().trim().optional(),
  admin_email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Enter a valid admin email",
    }),
  admin_first_name: z.string().trim().optional(),
  admin_last_name: z.string().trim().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateTenantDialog({ open, onClose }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    register,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      name: "",
      cooperative_type: "other",
      institution_name: "",
      description: "",
      primary_contact_email: "",
      primary_contact_phone: "",
      address: "",
      admin_email: "",
      admin_first_name: "",
      admin_last_name: "",
    },
  });
  const cooperativeType = watch("cooperative_type");
  const organisationLabel = cooperativeType === "academic"
    ? "Parent institution"
    : cooperativeType === "workplace"
      ? "Parent organisation / employer"
      : "Parent organisation (optional)";

  const { mutate, isPending } = useMutation({
    mutationFn: (values: FormValues) =>
      createTenant({
        code: values.code.toLowerCase(),
        name: values.name,
        cooperative_type: values.cooperative_type,
        description: values.description || undefined,
        primary_contact_email: values.primary_contact_email,
        primary_contact_phone: values.primary_contact_phone || undefined,
        institution_name: values.institution_name || undefined,
        address: values.address || undefined,
        admin_email: values.admin_email || undefined,
        admin_first_name: values.admin_first_name || undefined,
        admin_last_name: values.admin_last_name || undefined,
      }),
    onSuccess: (tenant) => {
      const invited =
        tenant.provisioning?.admin_invited && tenant.provisioning?.admin_email
          ? ` Invitation sent to ${tenant.provisioning.admin_email}.`
          : "";
      toast.success(`${tenant.name} created.${invited}`);
      queryClient.invalidateQueries({ queryKey: qk.tenants.root });
      queryClient.invalidateQueries({ queryKey: qk.reports.platformStats });
      reset();
      setServerError(null);
      onClose();
      // The create serializer's response omits `id`, so return to the list
      // (which is invalidated above) instead of guessing a detail URL.
      router.push("/platform/tenants");
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : "Could not create the society. Please try again."
      );
    },
  });

  function handleClose() {
    setServerError(null);
    reset();
    onClose();
  }

  return (
    <NmDialog
      className="platform-dialog"
      open={open}
      onClose={handleClose}
      title="Onboard a society"
      description="Creates the society with roles, default rules, branding and an optional admin invite."
      confirmLabel={isPending ? "Creating…" : "Create society"}
      onConfirm={handleSubmit((values) => mutate(values))}
      loading={isPending}
    >
      <form
        onSubmit={handleSubmit((values) => mutate(values))}
        className="flex flex-col gap-4"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NmField label="Society code" error={errors.code?.message} required>
            <NmInput
              icon={Building2}
              placeholder="e.g. acada"
              autoCapitalize="none"
              spellCheck={false}
              error={!!errors.code}
              {...register("code")}
            />
          </NmField>
          <NmField label="Society name" error={errors.name?.message} required>
            <NmInput
              placeholder="e.g. Ibadan Staff Cooperative"
              error={!!errors.name}
              {...register("name")}
            />
          </NmField>
        </div>

        <NmField label="Cooperative type" error={errors.cooperative_type?.message} required>
          <NmSelect {...register("cooperative_type")}>
            <option value="academic">Academic / institutional</option>
            <option value="workplace">Workplace / staff</option>
            <option value="community">Community</option>
            <option value="savings_credit">Savings and credit</option>
            <option value="housing">Housing</option>
            <option value="agricultural">Agricultural</option>
            <option value="multipurpose">Multipurpose</option>
            <option value="other">Other</option>
          </NmSelect>
        </NmField>

        <NmField
          label={organisationLabel}
          error={errors.institution_name?.message}
          hint="Optional — enter the university, employer, community, or umbrella organisation if applicable."
        >
          <NmInput
            placeholder={cooperativeType === "academic" ? "e.g. University of Ibadan" : cooperativeType === "workplace" ? "e.g. Ibadan Manufacturing Ltd." : "e.g. Community name or parent organisation"}
            error={!!errors.institution_name}
            {...register("institution_name")}
          />
        </NmField>

        <NmField label="Description" error={errors.description?.message}>
          <NmTextarea
            rows={2}
            placeholder="A short description of the society."
            error={!!errors.description}
            {...register("description")}
          />
        </NmField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NmField
            label="Contact email"
            error={errors.primary_contact_email?.message}
            required
          >
            <NmInput
              icon={Mail}
              type="email"
              placeholder="admin@society.org"
              error={!!errors.primary_contact_email}
              {...register("primary_contact_email")}
            />
          </NmField>
          <NmField
            label="Contact phone"
            error={errors.primary_contact_phone?.message}
            hint="International format, e.g. +234 801 234 5678"
          >
            <NmInput
              icon={Phone}
              type="tel"
              maxLength={32}
              placeholder="+234 800 000 0000"
              error={!!errors.primary_contact_phone}
              {...register("primary_contact_phone")}
            />
          </NmField>
        </div>

        <NmField label="Address" error={errors.address?.message}>
          <NmTextarea
            rows={2}
            placeholder="Society office address."
            error={!!errors.address}
            {...register("address")}
          />
        </NmField>

        <div className="border-t border-border/60 pt-4 flex flex-col gap-3">
          <p className="text-sm font-medium text-foreground">
            First society admin{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </p>
          <NmField
            label="Admin email"
            error={errors.admin_email?.message}
            hint="They'll get an email with a temporary password and a link to set their own."
          >
            <NmInput
              icon={Mail}
              type="email"
              placeholder="president@society.org"
              error={!!errors.admin_email}
              {...register("admin_email")}
            />
          </NmField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NmField label="First name" error={errors.admin_first_name?.message}>
              <NmInput
                placeholder="e.g. Bolanle"
                error={!!errors.admin_first_name}
                {...register("admin_first_name")}
              />
            </NmField>
            <NmField label="Last name" error={errors.admin_last_name?.message}>
              <NmInput
                placeholder="e.g. Ajayi"
                error={!!errors.admin_last_name}
                {...register("admin_last_name")}
              />
            </NmField>
          </div>
        </div>

        <div className="nm-inset rounded-xl px-4 py-3 flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-brand-primary mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            The society is created with its roles, a default rule set and
            branding — ready for the admin to import members and tune rules.
          </p>
        </div>

        {serverError && <NmErrorBanner message={serverError} />}
      </form>
    </NmDialog>
  );
}
