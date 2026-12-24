"use client";

/**
 * ShareProductDialog — create or edit a share capital product.
 *
 * POST /contributions/shares/products/  (new)
 * PATCH /contributions/shares/products/{id}/  (edit)
 *
 * Share capital is separate from savings contributions: members subscribe
 * units at a fixed price and dividends are declared against paid units.
 */

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "@/lib/action-feedback";
import { CalendarDays, Coins, Layers, Tag } from "lucide-react";
import { NmDialog } from "@/components/app/shared/NmDialog";
import { SetupFormSection } from "@/components/app/shared/SetupFormSection";
import {
  NmField,
  NmInput,
  NmSelect,
  NmTextarea,
  NmErrorBanner,
} from "@/components/app/shared/NmField";
import {
  createShareProduct,
  updateShareProduct,
} from "@/lib/api/contributions";
import { qk } from "@/lib/query-keys";
import { ApiError } from "@/lib/api/client";
import { localTodayIso } from "@/lib/utils";
import type { ShareProduct } from "@/lib/types";

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter a product name"),
    code: z
      .string()
      .trim()
      .min(2, "Enter a short code")
      .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
    description: z.string().trim().optional(),
    price_per_unit: z
      .string()
      .min(1, "Enter the price per unit")
      .refine((v) => Number(v) > 0, "Price must be greater than 0"),
    ownership_model: z.enum(["unitary", "multi"] as const, {
      error: "Choose the ownership model",
    }),
    min_units: z
      .string()
      .min(1, "Enter the minimum units")
      .refine((v) => Number(v) >= 1, "At least 1 unit"),
    max_units: z.string().optional(),
    authorized_units: z.string().optional(),
    effective_from: z.string().min(1, "Choose a start date"),
    is_active: z.boolean(),
  })
  .refine(
    (v) => !v.max_units || Number(v.max_units) >= Number(v.min_units),
    { message: "Max units must be at least the minimum", path: ["max_units"] }
  )
  .refine(
    (v) => v.ownership_model !== "unitary" || Number(v.min_units) <= 1,
    {
      message: "Unitary ownership allows exactly one unit per member",
      path: ["min_units"],
    }
  );

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  product?: ShareProduct | null;
}

export function ShareProductDialog({ open, onClose, product }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      code: "",
      description: "",
      price_per_unit: "",
      ownership_model: "unitary",
      min_units: "1",
      max_units: "",
      authorized_units: "",
      effective_from: localTodayIso(),
      is_active: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      name: product?.name ?? "",
      code: product?.code ?? "",
      description: product?.description ?? "",
      price_per_unit: product?.price_per_unit ?? "",
      ownership_model: product?.ownership_model ?? "unitary",
      min_units: product ? String(product.min_units) : "1",
      max_units: product?.max_units != null ? String(product.max_units) : "",
      authorized_units:
        product?.authorized_units != null ? String(product.authorized_units) : "",
      effective_from: product?.effective_from ?? localTodayIso(),
      is_active: product?.is_active ?? true,
    });
  }, [open, product, reset]);

  function handleClose() {
    setServerError(null);
    onClose();
  }

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: Partial<ShareProduct>) =>
      product
        ? updateShareProduct(product.id, payload)
        : createShareProduct(payload),
    onSuccess: () => {
      toast.success(product ? "Share product updated" : "Share product created");
      queryClient.invalidateQueries({ queryKey: qk.contributions.shareProducts });
      setServerError(null);
      onClose();
    },
    onError: (err) => {
      setServerError(
        err instanceof ApiError
          ? err.messages.join(" ")
          : `Could not ${product ? "update" : "create"} the share product. Please try again.`
      );
    },
  });

  function onSubmit(values: FormValues) {
    setServerError(null);
    mutate({
      name: values.name,
      code: values.code,
      description: values.description || "",
      price_per_unit: values.price_per_unit,
      ownership_model: values.ownership_model,
      min_units: Number(values.min_units),
      max_units: values.max_units ? Number(values.max_units) : null,
      authorized_units: values.authorized_units
        ? Number(values.authorized_units)
        : null,
      effective_from: values.effective_from,
      is_active: values.is_active,
    });
  }

  return (
    <NmDialog
      className="share-products-dialog max-w-2xl"
      open={open}
      onClose={handleClose}
      title={product ? "Edit share product" : "New share product"}
      description="Define the share price, ownership rules and when members can subscribe."
      confirmLabel={
        isPending
          ? product
            ? "Saving…"
            : "Creating…"
          : product
            ? "Save changes"
            : "Create product"
      }
      onConfirm={handleSubmit(onSubmit)}
      loading={isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="setup-product-form" noValidate>
        <SetupFormSection title="Share product details" description="Choose how this share issue appears to members.">
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Product name" error={errors.name?.message} required>
              <NmInput icon={Layers} placeholder="e.g. Ordinary Shares" error={!!errors.name} {...register("name")} />
            </NmField>
            <NmField label="Product code" hint="A unique short code for reports, e.g. ord-shares." error={errors.code?.message} required>
              <NmInput icon={Tag} placeholder="e.g. ord-shares" autoCapitalize="none" error={!!errors.code} {...register("code")} />
            </NmField>
          </div>
          <NmField label="Description" error={errors.description?.message}>
            <NmTextarea rows={2} placeholder="What does this share issue represent?" error={!!errors.description} {...register("description")} />
          </NmField>
        </SetupFormSection>

        <SetupFormSection title="Price and availability" description="Set the price members pay for each share and when subscriptions begin.">
          <div className="setup-form-grid setup-form-grid-two">
            <NmField label="Price per unit (₦)" hint="Every unit in this issue uses this price." error={errors.price_per_unit?.message} required>
              <NmInput icon={Coins} type="number" min={0} step="0.01" placeholder="e.g. 10000" error={!!errors.price_per_unit} {...register("price_per_unit")} />
            </NmField>
            <NmField label="Effective from" error={errors.effective_from?.message} required>
              <NmInput icon={CalendarDays} type="date" error={!!errors.effective_from} {...register("effective_from")} />
            </NmField>
          </div>
          <NmField label="Ownership model" hint="Choose one unit per member, or allow members to buy multiple units." error={errors.ownership_model?.message} required>
            <NmSelect error={!!errors.ownership_model} {...register("ownership_model")}>
              <option value="unitary">One unit per member</option>
              <option value="multi">Multiple units per member</option>
            </NmSelect>
          </NmField>
        </SetupFormSection>

        <SetupFormSection title="Unit limits" description="Control the minimum and maximum a member may hold.">
          <div className="setup-form-grid setup-form-grid-three">
            <NmField label="Minimum units" error={errors.min_units?.message} required>
              <NmInput type="number" min={1} placeholder="e.g. 1" error={!!errors.min_units} {...register("min_units")} />
            </NmField>
            <NmField label="Maximum per member" hint="Leave blank for no limit." error={errors.max_units?.message}>
              <NmInput type="number" min={1} placeholder="No limit" error={!!errors.max_units} {...register("max_units")} />
            </NmField>
            <NmField label="Authorized units" hint="Total units this issue can offer; optional." error={errors.authorized_units?.message}>
              <NmInput type="number" min={1} placeholder="Optional" error={!!errors.authorized_units} {...register("authorized_units")} />
            </NmField>
          </div>
        </SetupFormSection>

        <label className="setup-form-toggle">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-primary" {...register("is_active")} />
          <span>
            <span className="block text-sm font-semibold text-foreground">Offer this product to members</span>
            <span className="block text-xs text-muted-foreground mt-0.5">Members can subscribe while the product is active. Inactive products remain on record.</span>
          </span>
        </label>

        {serverError && <NmErrorBanner message={serverError} />}
      </form>
    </NmDialog>
  );
}
