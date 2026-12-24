"use client";

import { toast as sonnerToast } from "sonner";

export type ActionFeedbackKind = "success" | "error";

export type ActionFeedbackDetail = {
  kind: ActionFeedbackKind;
  message: string;
};

const ACTION_FEEDBACK_EVENT = "coopledger:action-feedback";

function showActionFeedback(kind: ActionFeedbackKind, message: unknown) {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent<ActionFeedbackDetail>(ACTION_FEEDBACK_EVENT, {
      detail: {
        kind,
        message: typeof message === "string" ? message : "Please try again.",
      },
    }),
  );
}

/**
 * Success and action errors use one app-wide, accessible acknowledgement
 * dialog. Warnings and informational notices stay as lightweight toasts.
 */
export const toast = {
  ...sonnerToast,
  success: (...args: Parameters<typeof sonnerToast.success>) =>
    showActionFeedback("success", args[0]),
  error: (...args: Parameters<typeof sonnerToast.error>) =>
    showActionFeedback("error", args[0]),
};

export { ACTION_FEEDBACK_EVENT };
