import Image from "next/image";

type LogoProps = {
  className?: string;
};

export default function Logo({ className = "" }: LogoProps) {
  return (
    <Image
      src="/logo.svg"
      alt="RIVEN"
      width={208}
      height={56}
      className={`riven-logo block h-auto w-full ${className}`}
    />
  );
}
