"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { NmDialog } from "@/components/app/shared/NmDialog";
import {
  ACTION_FEEDBACK_EVENT,
  type ActionFeedbackDetail,
} from "@/lib/action-feedback";

export function ActionFeedbackHost() {
  const [feedback, setFeedback] = useState<ActionFeedbackDetail | null>(null);

  useEffect(() => {
    function handleFeedback(event: Event) {
      const detail = (event as CustomEvent<ActionFeedbackDetail>).detail;
      if (detail?.message) setFeedback(detail);
    }

    window.addEventListener(ACTION_FEEDBACK_EVENT, handleFeedback);
    return () => window.removeEventListener(ACTION_FEEDBACK_EVENT, handleFeedback);
  }, []);

  const isSuccess = feedback?.kind === "success";
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  return (
    <NmDialog
      open={!!feedback}
      onClose={() => setFeedback(null)}
      title={isSuccess ? "Action completed" : "Action could not be completed"}
      description={feedback?.message}
      hideFooter
      className="action-feedback-dialog"
    >
      <div className={`action-feedback-body ${isSuccess ? "is-success" : "is-error"}`}>
        <span className="action-feedback-icon" aria-hidden="true">
          <Icon />
        </span>
        <button
          type="button"
          onClick={() => setFeedback(null)}
          className="action-feedback-dismiss"
          autoFocus
        >
          Got it
        </button>
      </div>
    </NmDialog>
  );
}
