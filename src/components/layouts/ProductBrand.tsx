import Image from "next/image";

export function ProductMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/icon.png"
      alt=""
      aria-hidden="true"
      width={397}
      height={383}
      className={className}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}

export function ProductLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/logo-lockup.png"
      alt="CoopLedger"
      width={1715}
      height={431}
      className={className}
      loading="eager"
    />
  );
}
