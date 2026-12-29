import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Mail,
  MessageCircle,
  PhoneCall,
  UserRoundPlus,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const supportEmails = ["ifeoluwa.bankole05@gmail.com", "awoseyiayomikun@gmail.com"];
const supportPhones = ["07067770855", "+234 706 058 6906"];
const introMessage = "Hello CoopLedger team, I would like help creating an account for my cooperative.";
const contactTemplate = `${introMessage}\n\nCooperative name:\nInstitution and location:\nMy name and role:\nEmail:\nPhone number:\nApproximate number of members:\nWhat we need help setting up (contributions, loans, payroll, ledger accounts, etc.):`;

export function CreateAccountCTA() {
  const emailHref = `mailto:${supportEmails.join(",")}?subject=${encodeURIComponent("Help setting up a CoopLedger account")}&body=${encodeURIComponent(contactTemplate)}`;
  const phoneActions = supportPhones.map((phone, index) => ({
    label: index === 0 ? "0706 777 0855" : "+234 706 058 6906",
    href: `tel:${phone.replace(/[\s()-]/g, "")}`,
  }));
  const whatsappActions = supportPhones.map((phone, index) => ({
    label: index === 0 ? "0706 777 0855" : "+234 706 058 6906",
    href: `https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "234")}?text=${encodeURIComponent(contactTemplate)}`,
    external: true,
  }));

  return (
    <Dialog>
      <DialogTrigger
        render={
          <button type="button" className="landing-account-cta">
            <span>Create account</span>
            <UserRoundPlus aria-hidden="true" />
          </button>
        }
      />
      <DialogContent className="landing-contact-dialog" showCloseButton>
        <DialogHeader className="landing-contact-header">
          <span className="landing-contact-icon"><UserRoundPlus aria-hidden="true" /></span>
          <p className="landing-section-eyebrow">CoopLedger setup</p>
          <DialogTitle>Want help getting your cooperative started?</DialogTitle>
          <DialogDescription>
            Choose how you would like to reach us. We’ll guide you through setting up your cooperative account.
          </DialogDescription>
        </DialogHeader>
        <div className="landing-contact-options">
          <ContactOption
            href={emailHref}
            icon={<Mail aria-hidden="true" />}
            title="Send us an email"
            detail={supportEmails.join(" · ")}
            action="Email us"
          />
          <ContactOption
            icon={<MessageCircle aria-hidden="true" />}
            title="Message us on WhatsApp"
            detail="Choose a contact"
            actions={whatsappActions}
          />
          <ContactOption
            icon={<PhoneCall aria-hidden="true" />}
            title="Call our team"
            detail="Choose a number"
            actions={phoneActions}
          />
        </div>
        <p className="landing-contact-note">Already have an account? <Link href="/login">Sign in here.</Link></p>
      </DialogContent>
    </Dialog>
  );
}

function ContactOption({
  href,
  icon,
  title,
  detail,
  action,
  actions,
  external = false,
}: {
  href?: string;
  icon: ReactNode;
  title: string;
  detail: string;
  action?: string;
  actions?: Array<{ label: string; href: string; external?: boolean }>;
  external?: boolean;
}) {
  const content = (
    <>
      <span className="landing-contact-option-icon">{icon}</span>
      <span className="landing-contact-option-copy"><strong>{title}</strong><small>{detail}</small></span>
      {href && <span className="landing-contact-option-action">{action ?? "Contact us"} <ArrowUpRight aria-hidden="true" /></span>}
      {actions && <span className="landing-contact-action-list">{actions.map((item) => <a key={item.href} href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noreferrer" : undefined}>{item.label} <ArrowUpRight aria-hidden="true" /></a>)}</span>}
    </>
  );

  if (actions?.length) {
    return <div className="landing-contact-option">{content}</div>;
  }

  if (!href) {
    return <div className="landing-contact-option is-unavailable" aria-disabled="true">{content}</div>;
  }

  return (
    <a
      className="landing-contact-option"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {content}
    </a>
  );
}
