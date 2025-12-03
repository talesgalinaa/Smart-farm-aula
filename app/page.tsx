"use client"

import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./firebaseConfig";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import Hero from "@/components/Hero";
import Features from "@/components/Features";
import About from "@/components/About";
import ScrollVelocity from "@/components/ScrollVelocity";
import { ParallaxScroll } from "@/components/ParallaxScroll";
import Contact from "@/components/Contact";
import Squares from "@/components/Squares";
import Particles from "@/components/Particles";

const Page = () => {
  const router = useRouter();
  const [user, loading] = useAuthState(auth);
  
  useEffect(() => {
    if (!loading && !user) {
      router.push("/log-in");
    }
  }, [user, loading, router]);

  return (
    <div className="bg-black">
      <Hero/>
      <div className="relative">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Squares 
            speed={0.5}
            squareSize={40}
            direction={'down'}
            borderColor={'#146c3b'}
            hoverFillColor={'#222'}
            
          />
        </div>
        <div className="relative z-1">
        <About/>
        <Features/>
        </div>
      </div>
      <ScrollVelocity
        texts={["SmartFarm", "A Fazenda Inteligente"]} 
        velocity={100} 
        className="custom-scroll-text"
      />
      <div className="relative">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Particles
    particleColors={['#146c3b', '#146c3b']}
    particleCount={600}
    particleSpread={10}
    speed={0.2}
    particleBaseSize={250}
    moveParticlesOnHover={true}
    alphaParticles={false}
    disableRotation={false}
  />
        </div>
        <div className="relative z-1">
        <ParallaxScroll/>
        <Contact/>
        </div>
      </div>
    </div>
  );
};

export default Page;