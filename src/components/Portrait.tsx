import Image from "next/image";

export default function Portrait({ sizes, className }: { sizes: string; className?: string }) {
  return (
    <picture>
      <source srcSet="/assets/images/portrait-480.jpg 480w, /assets/images/portrait-960.jpg 960w" sizes={sizes} />
      <Image src="/assets/images/Portrait.png" alt="Selina Mogicato" className={className} fill sizes={sizes} loading="eager" fetchPriority="high" />
    </picture>
  );
}
