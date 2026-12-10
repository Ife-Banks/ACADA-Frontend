import type { ReactNode } from "react";

export function SetupFormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="setup-form-section">
      <div className="setup-form-section-heading">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      <div className="setup-form-section-fields">{children}</div>
    </section>
  );
}
