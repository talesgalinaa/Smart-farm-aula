import DecayCard from "./DecayCard"
import RippleButton from "./RippleButton"

export default function About() {
  return (
    <div
      id="about-section"
      className="flex flex-col lg:flex-row justify-center items-center pt-12 sm:pt-20 md:pt-28 lg:pt-36 p-6 sm:p-10 md:p-16 lg:p-24"
    >
      <div className="flex flex-col justify-center items-start gap-3 sm:gap-4 w-full lg:w-[50%]">
        <h1 className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold">
          O que é a <br />
          Smartfarm?
        </h1>

        <div className="w-16 sm:w-20 md:w-24 h-[2px] sm:h-[3px] bg-[#49e993] rounded-full"></div>

        <div className="flex flex-col items-start mt-2 sm:mt-3 md:mt-4 gap-4 sm:gap-6 md:gap-8">
          <p className="text-gray-100 text-sm sm:text-base md:text-lg max-w-prose leading-relaxed">
            A Smartfarm Keyestudio ESP32 é um kit de aprendizado para automação agrícola baseado na placa de
            microcontrolador ESP32, que inclui vários sensores para monitorar o ambiente de uma fazenda.
            <br />
            <br />O kit permite que os usuários aprendam a criar sistemas de Internet das Coisas (IoT) para gerenciar e
            automatizar tarefas agrícolas de forma inteligente, através da programação em plataformas como Arduino ou
            Scratch.
          </p>

          <RippleButton
            color="#49e993"
            className="bg-neutral-900 text-base sm:text-lg md:text-xl py-2 sm:py-2.5 md:py-3 px-4 sm:px-5 md:px-6 rounded-lg text-[#49e993] font-semibold"
          >
            Visitar documentação
          </RippleButton>
        </div>
      </div>

      <div className="w-full lg:w-[50%] hidden lg:flex items-center justify-center mt-8 lg:mt-0 lg:ml-12 xl:ml-24">
        <DecayCard
          containerId="about-section"
          width={400}
          height={400}
          image="./smartfarmcard.webp"
        ></DecayCard>
      </div>
    </div>
  )
}
