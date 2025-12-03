"use client"
import Image from "next/image"
import { Anton } from "next/font/google"
import { IconBrandAmazon, IconBrandGithub, IconFile } from "@tabler/icons-react"

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas-neue",
})

export default function Hero() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Fundo com gradiente radial */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#7ee7ad_-20%,#146c3b_85%)]" />



      {/* Conteúdo principal */}
      <div className="absolute inset-0 flex flex-col justify-center items-center gap-4 sm:gap-6 px-4">
        {/* Imagem acima do título */}
        <div className="absolute w-[90%] h-[90%] sm:w-[85%] sm:h-[70%] md:w-[80%] md:h-[75%] lg:w-[75%]">
          <Image alt="Fazenda" src="/smartfarm.png" fill className="object-contain" priority />
        </div>

        <h1
          className={`${anton.className} text-[18vw] sm:text-[15vw] md:text-[13vw] lg:text-[12.5vw] font-black text-white leading-none text-center`}
        >
          SMARTFARM
        </h1>

        <button className="group relative bg-gradient-to-r from-[#49e993] to-[#3dd483] px-8 py-3 sm:px-10 sm:py-3.5 md:px-14 md:py-4 rounded-full text-white text-base sm:text-lg md:text-xl font-bold shadow-lg shadow-[#49e993]/40 hover:shadow-xl hover:shadow-[#49e993]/60 hover:scale-105 transition-all duration-300 z-10 flex items-center gap-3 overflow-hidden">
          {/* Efeito de brilho no hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

          <span className="relative z-10">Acessar Dashboard</span>
        </button>

        <div className="hidden lg:block absolute w-0.5 h-24 bg-white left-13 bottom-87" />
        <div className="hidden lg:block text-white absolute font-light left-[-25] bottom-60 rotate-270">
          ARRASTE PARA BAIXO
        </div>
        <div className="hidden lg:block absolute w-0.5 h-24 bg-white right-13 bottom-87" />
        <div className="hidden lg:block text-white absolute font-light right-[-25] bottom-60 rotate-270">
          ARRASTE PARA BAIXO
        </div>

        <div className="absolute flex flex-row gap-6 sm:gap-8 md:gap-12 left-4 sm:left-6 md:left-10 bottom-6 sm:bottom-8 md:bottom-10">
          <IconBrandGithub
            size={20}
            className="text-white cursor-pointer transition-transform duration-300 hover:scale-110 hover:-translate-y-1 sm:w-6 sm:h-6"
          />
          <IconFile
            size={20}
            className="text-white cursor-pointer transition-transform duration-300 hover:scale-110 hover:-translate-y-1 sm:w-6 sm:h-6"
          />
          <IconBrandAmazon
            size={20}
            className="text-white cursor-pointer transition-transform duration-300 hover:scale-110 hover:-translate-y-1 sm:w-6 sm:h-6"
          />
        </div>
      </div>
    </div>
  )
}
