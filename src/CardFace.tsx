const imgGroup1 = "/assets/6a295.svg";

/** Card background and title, shared by the main card and the envelope intro. */
export default function CardFace({ priority = false }: { priority?: boolean }) {
  return (
    <>
      <div className="absolute inset-[-0.3%_-0.41%]">
        <img
          alt=""
          className="block size-full max-w-none"
          src={imgGroup1}
          width={494}
          height={663}
          loading="eager"
          fetchPriority={priority ? "high" : "auto"}
        />
      </div>

      <h1 className="absolute inset-x-0 top-[9.56%] text-center font-['Great_Vibes',cursive] text-[5.53cqw] leading-[normal] tracking-[0.52cqw] whitespace-nowrap text-black text-shadow-[1px_1px_8px_rgba(0,0,0,0.3)] max-sm:top-[12%] max-sm:text-[5cqw] max-sm:tracking-[0.6cqw]">
        Feliz Navidad y Próspero Año Nuevo
      </h1>
      <h1 className="absolute inset-x-0 top-[15.56%] text-center font-['Great_Vibes',cursive] text-[5.53cqw] leading-[normal] tracking-[0.52cqw] whitespace-nowrap text-black text-shadow-[1px_1px_8px_rgba(0,0,0,0.3)] max-sm:top-[17%] max-sm:text-[5cqw] max-sm:tracking-[0.6cqw]">
        Te desea la familia Cortes
      </h1>
    </>
  );
}
