"use client";

import { ContainerScroll } from "./ui/container-scroll-animation";
 
export function ParallaxScroll() {
  return (
    <div className="flex flex-col overflow-hidden">
      <ContainerScroll
        titleComponent={
        <>
        <h1 className="text-4xl font-semibold text-white dark:text-black">
            O Maior Exemplo de <br />
        <span className="text-4xl md:text-[6rem] font-bold mt-1 leading-none">
            Agricultura Inteligente
        </span>
        </h1>
        </>
        }
      >
        <img
          src={`/smartfarmscreen.webp`}
          alt="hero"
          height={720}
          width={1400}
          className="mx-auto rounded-2xl object-cover h-full object-center"
          draggable={false}
        />
      </ContainerScroll>
    </div>
  );
}