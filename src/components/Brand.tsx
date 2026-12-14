import Image from "next/image";

export default function Brand() {
  return (
    <>
      <span className="brand-mark"><Image src="/assets/images/Logo.png" alt="" width={27} height={27} /></span>
      <span>Selina Mogicato</span>
    </>
  );
}
