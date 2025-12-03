
import ProfileCard from "./ProfileCard"

export default function Contact() {
  return (
    <div className="flex flex-col justify-center items-center px-6 sm:px-10 md:px-16 lg:px-24">
      <h1 className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold self-start">Entre em Contato</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-full mt-12">
        <ProfileCard
            name="Pedro Zilio"
            title="Desenvolvedor de software"
            handle="zzilio"
            status="Online"
            contactText="Currículo"
            avatarUrl="pedro.png"
            miniAvatarUrl="pedro.png"
            iconUrl="/code.png"
            showUserInfo={true}
            enableTilt={true}
            enableMobileTilt={false}
            behindGlowEnabled={true}
            onContactClick={() => console.log('Contact clicked')}
        />

        <ProfileCard
            name="Felipe Dorneles"
            title="Desenvolvedor de software"
            handle="felipe.drnls"
            status="Online"
            contactText="Currículo"
            avatarUrl="felipe.png"
            miniAvatarUrl="felipe.png"
            iconUrl="/code.png"
            showUserInfo={true}
            enableTilt={true}
            enableMobileTilt={false}
            behindGlowEnabled={true}
            onContactClick={() => console.log('Contact clicked')}
        />

        <ProfileCard
            name="Pedro Zilio"
            title="Desenvolvedor de software"
            handle="zzilio"
            status="Online"
            contactText="Currículo"
            avatarUrl="pedro.png"
            miniAvatarUrl="pedro.png"
            iconUrl="/code.png"
            showUserInfo={true}
            enableTilt={true}
            enableMobileTilt={false}
            behindGlowEnabled={true}
            onContactClick={() => console.log('Contact clicked')}
        />

        <ProfileCard
            name="Pedro Zilio"
            title="Desenvolvedor de software"
            handle="zzilio"
            status="Online"
            contactText="Currículo"
            avatarUrl="pedro.png"
            miniAvatarUrl="pedro.png"
            iconUrl="code.png"
            showUserInfo={true}
            enableTilt={true}
            enableMobileTilt={false}
            behindGlowEnabled={true}
            onContactClick={() => console.log('Contact clicked')}
        />
      </div>
    </div>
  )
}

