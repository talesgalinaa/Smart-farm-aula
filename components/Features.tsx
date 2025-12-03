import { IconPhotoSensor } from "@tabler/icons-react"
import { IconBulb, IconDroplet, IconWind } from "@tabler/icons-react"
import SpotlightCard from "./SpotlightCard"

export default function Features() {
  return (
    <div className="flex flex-col justify-center items-center p-6 sm:p-10 md:p-16 lg:p-20 xl:p-24 px-6 sm:px-10 md:px-16 lg:px-20 xl:px-24">
      <h1 className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold self-start">
        Funcionalidades
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 md:gap-6 w-full max-w-8xl mt-6 sm:mt-8 md:mt-10 lg:mt-12">
        <SpotlightCard className="flex flex-col items-start justify-center h-full p-5 sm:p-6">
          <IconPhotoSensor size={28} className="text-[#49e993] mb-3 sm:mb-4 sm:w-8 sm:h-8" />
          <div className="text-white text-xl sm:text-2xl font-semibold mb-2">Sensores em tempo real</div>
          <div className="text-slate-300 text-sm sm:text-base">
            Visualize temperatura, umidade, luz, nível de água e umidade do solo em tempo real.
          </div>
        </SpotlightCard>

        <SpotlightCard className="flex flex-col items-start justify-center h-full p-5 sm:p-6">
          <IconWind size={28} className="text-[#49e993] mb-3 sm:mb-4 sm:w-8 sm:h-8" />
          <div className="text-white text-xl sm:text-2xl font-semibold mb-2">Controle climático remoto</div>
          <div className="text-slate-300 text-sm sm:text-base">
            Ative ventiladores, ajuste temperatura alvo e automatize resfriamento a partir do painel.
          </div>
        </SpotlightCard>

        <SpotlightCard className="flex flex-col items-start justify-center h-full p-5 sm:p-6">
          <IconDroplet size={28} className="text-[#49e993] mb-3 sm:mb-4 sm:w-8 sm:h-8" />
          <div className="text-white text-xl sm:text-2xl font-semibold mb-2">Irrigação automática</div>
          <div className="text-slate-300 text-sm sm:text-base">
            Controle a bomba, dispare irrigação manual e defina limites de umidade para automações.
          </div>
        </SpotlightCard>

        <SpotlightCard className="flex flex-col items-start justify-center h-full p-5 sm:p-6">
          <IconBulb size={28} className="text-[#49e993] mb-3 sm:mb-4 sm:w-8 sm:h-8" />
          <div className="text-white text-xl sm:text-2xl font-semibold mb-2">Iluminação PWM</div>
          <div className="text-slate-300 text-sm sm:text-base">
            Ajuste brilho do LED via PWM e programe modos automáticos com base no sensor de luminosidade.
          </div>
        </SpotlightCard>
      </div>
    </div>
  )
}
