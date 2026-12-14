import Image from "next/image";

export default function Portrait({ sizes }: { sizes: string }) {
  return (
    <picture>
      <source srcSet="/assets/images/portrait-480.jpg 480w, /assets/images/portrait-960.jpg 960w" sizes={sizes} />
      <Image src="/assets/images/Portrait.png" alt="Selina Mogicato" fill sizes={sizes} loading="eager" fetchPriority="high" />
    </picture>
  );
}
