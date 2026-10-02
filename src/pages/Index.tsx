import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Leaf, Globe } from "lucide-react";
import { useEffect, useState } from "react";

// --- ANIMATION HELPERS ---
const FadeIn = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-10%" }}
    transition={{ duration: 0.45, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

const ImageEntry = ({ src, alt, className = "", fallback }: { src?: string, alt: string, className?: string, fallback: React.ReactNode }) => {
  const [imgError, setImgError] = useState(!src);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.03 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`relative overflow-hidden ${className}`}
    >
      {!imgError ? (
        <img src={src} alt={alt} className="absolute inset-0 w-full h-full object-cover" onError={() => setImgError(true)} />
      ) : (
        <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-900">
          {fallback}
        </div>
      )}
    </motion.div>
  );
};

const Index = () => {
  const { isAuthenticated } = useAuth();
  const { setShowLanguageModal, t } = useLanguage();
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  return (
    <div className="bg-[#FAF9F6] dark:bg-[#0B0C0A] min-h-screen text-foreground font-body overflow-x-hidden selection:bg-primary/20">
      
      {/* NAVBAR */}
      <nav className="absolute top-0 left-0 right-0 z-50 flex justify-between items-center px-6 lg:px-12 py-8 text-white">
        <div className="flex items-center gap-3 drop-shadow-md">
          <Leaf className="h-6 w-6" />
          <span className="font-display font-extrabold text-2xl tracking-tighter uppercase">KrushiRaah</span>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <Button variant="outline" size="icon" onClick={() => setShowLanguageModal(true)} className="rounded-full bg-transparent border-white/70 text-white hover:bg-white hover:text-black transition-colors shadow-sm w-10 h-10 flex items-center justify-center">
            <Globe className="h-4 w-4" />
          </Button>
          <Button asChild variant="outline" className="rounded-full bg-transparent border-white/70 text-white hover:bg-white hover:text-black transition-colors px-6 font-mono text-xs uppercase tracking-widest shadow-sm">
            <Link to={isAuthenticated ? "/dashboard" : "/login"}>
              {isAuthenticated ? "Dashboard" : "Sign In"}
            </Link>
          </Button>
        </div>
      </nav>

      {/* CHAPTER 01: LAND (Reference 01) */}
      <section className="relative w-full h-[90vh] md:h-screen flex flex-col justify-end p-6 md:p-12 lg:p-24 overflow-hidden">
        <motion.div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/src/assets/ref_01.jpg')", y: heroY }}
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col items-start text-white">
          <motion.h1 
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
            className="font-display text-7xl md:text-8xl lg:text-[140px] font-extrabold leading-[0.85] tracking-tighter uppercase max-w-4xl"
            dangerouslySetInnerHTML={{ __html: t("landing.chapter1.title") }}
          />
          
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: "easeOut" }}
            className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-8 w-full justify-between"
          >
            <p className="font-mono text-sm md:text-base uppercase tracking-widest text-white/80 max-w-md">
              <span dangerouslySetInnerHTML={{ __html: t("landing.chapter1.subtitle") }} />
            </p>
            <Button asChild size="lg" className="rounded-full bg-white text-black hover:bg-zinc-200 px-8 h-14 font-mono text-xs uppercase tracking-widest">
              <Link to={isAuthenticated ? "/dashboard" : "/signup"}>{t("landing.exploreBtn")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* CHAPTER 02: FIELD (Reference 02) */}
      <section className="py-32 px-6 lg:px-24 bg-[#FAF9F6] dark:bg-[#0B0C0A] text-foreground">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-16 md:gap-24 items-center">
          <div className="w-full md:w-1/2">
            <ImageEntry 
              src="/src/assets/ref_02.jpg"
              alt="Ploughed Indian Field" 
              className="w-full aspect-[4/5] rounded-xl" 
              fallback={<div className="w-full h-full bg-gradient-to-br from-[#E8E4D9] to-[#D1C9B0] dark:from-[#2A2E28] dark:to-[#1A1C19] flex flex-col items-center justify-center text-black/40 dark:text-white/40 overflow-hidden relative"><div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg width=%22100%25%22 height=%22100%25%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M0,100 Q50,0 100,100 T200,100%22 fill=%22none%22 stroke=%22currentColor%22 stroke-width=%221%22/%3E%3C/svg%3E')", backgroundSize: "100px 100px" }} /><span className="font-mono uppercase tracking-widest text-xs z-10 font-semibold mix-blend-overlay">{t("landing.chapter2.ref")}</span></div>} 
            />
          </div>
          <div className="w-full md:w-1/2 flex flex-col justify-center">
            <FadeIn>
              <h2 className="font-display text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight uppercase mb-8">
                {t("landing.chapter2.title")}
              </h2>
              <p className="text-xl md:text-2xl text-muted-foreground font-light leading-relaxed max-w-lg">
                {t("landing.chapter2.desc")}
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* CHAPTER 03: SIGNAL (Reference 03) */}
      <section className="py-32 lg:py-48 px-6 lg:px-24 bg-[#E8E4D9] dark:bg-[#0B0C0A] relative overflow-hidden">
        {/* Aerial Geometry Background */}
        <div className="absolute inset-0 opacity-[0.15] dark:opacity-10 pointer-events-none bg-cover bg-center mix-blend-multiply dark:mix-blend-screen" style={{ backgroundImage: "url('/src/assets/ref_03.jpg')" }} />
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row justify-between gap-16 lg:gap-24">
          
          <div className="w-full lg:w-1/2">
            <FadeIn>
              <h2 
                className="font-display text-6xl md:text-8xl lg:text-[7rem] font-extrabold leading-[0.85] tracking-tighter uppercase text-[#1A2E20] dark:text-[#E8E4D9] sticky top-32"
                dangerouslySetInnerHTML={{ __html: t("landing.chapter3.title") }}
              />
            </FadeIn>
          </div>

          <div className="w-full lg:w-5/12 flex flex-col justify-center gap-10">
            {[
              { label: t("landing.chapter3.label1"), value: t("landing.chapter3.value1"), desc: t("landing.chapter3.desc1") },
              { label: t("landing.chapter3.label2"), value: t("landing.chapter3.value2"), desc: t("landing.chapter3.desc2") },
              { label: t("landing.chapter3.label3"), value: t("landing.chapter3.value3"), desc: t("landing.chapter3.desc3") }
            ].map((feature, i) => (
              <FadeIn key={feature.value} delay={i * 0.15} className="group cursor-default relative">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-2 h-2 rounded-full bg-[#2A4035]/30 dark:bg-primary/50 group-hover:bg-[#1A2E20] dark:group-hover:bg-primary group-hover:scale-150 transition-all duration-300" />
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#2A4035] dark:text-primary">{feature.label}</p>
                </div>
                <p className="font-display text-3xl md:text-4xl font-bold mb-3 text-[#1A2E20] dark:text-[#E8E4D9]/90 group-hover:text-black dark:group-hover:text-white transition-colors">{feature.value}</p>
                <p className="text-lg text-[#2A4035]/70 dark:text-white/50 font-light leading-relaxed group-hover:text-[#1A2E20] dark:group-hover:text-white/80 transition-colors">
                  {feature.desc}
                </p>
                <div className="w-full h-[1px] bg-[#1A2E20]/10 dark:bg-white/10 mt-8 group-hover:bg-[#1A2E20]/30 dark:group-hover:bg-primary/30 transition-colors" />
              </FadeIn>
            ))}
          </div>

        </div>
      </section>

      {/* CHAPTER 04 & 07: CROP & INTELLIGENCE (References 05 & 09) */}
      <section className="py-32 lg:py-48 px-6 lg:px-24 bg-[#0A100D] text-white relative overflow-hidden">
        {/* Deep, subtle background of the wet leaf */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-cover bg-center mix-blend-screen blur-sm" style={{ backgroundImage: "url('/src/assets/ref_05.jpg')" }} />
        
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
          
          {/* Left: Text & UI Box */}
          <div className="w-full lg:w-5/12 flex flex-col justify-center relative z-20">
            <FadeIn>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-[1px] w-12 bg-cyan-400/50"></div>
                <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">{t("landing.chapter4.label")}</span>
              </div>
              <h2 className="font-display text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight uppercase mb-6">
                {t("landing.chapter4.title")}
              </h2>
              <p className="text-xl md:text-2xl text-zinc-400 font-light leading-relaxed mb-12">
                {t("landing.chapter4.desc")}
              </p>
            </FadeIn>
            
            <FadeIn delay={0.2} className="relative">
              {/* Glassmorphic diagnostic card */}
              <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl font-mono shadow-2xl relative overflow-hidden group">
                {/* Animated top border glow */}
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                
                <p className="text-xs text-white/40 uppercase tracking-widest mb-6">{t("landing.chapter4.diagnostic")}</p>
                <div className="flex justify-between items-end mb-4">
                  <p className="text-2xl text-white font-semibold">{t("landing.chapter4.blight")}</p>
                  <span className="text-cyan-400 text-sm">94.2%</span>
                </div>
                <div className="w-full bg-black/50 h-1 mb-8 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: "94.2%" }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)]" 
                  />
                </div>
                
                <p className="text-xs text-white/40 uppercase tracking-widest mb-5">{t("landing.chapter4.protocol")}</p>
                <ul className="text-sm text-zinc-300 space-y-4">
                  <li className="flex items-start gap-4"><span className="text-cyan-400/70">01</span> {t("landing.chapter4.step1")}</li>
                  <li className="flex items-start gap-4"><span className="text-cyan-400/70">02</span> {t("landing.chapter4.step2")}</li>
                  <li className="flex items-start gap-4"><span className="text-cyan-400/70">03</span> {t("landing.chapter4.step3")}</li>
                </ul>
              </div>
            </FadeIn>
          </div>

          {/* Right: The Image */}
          <div className="w-full lg:w-7/12 relative">
            <FadeIn delay={0.1}>
              <div className="relative rounded-[2rem] overflow-hidden aspect-square md:aspect-[4/5] shadow-2xl bg-black">
                <ImageEntry 
                  src="/src/assets/ref_09.jpg" 
                  alt="Crop Analysis" 
                  className="w-full h-full opacity-90 hover:opacity-100 transition-opacity duration-700" 
                  fallback={<div className="w-full h-full bg-[#111A16]" />} 
                />
                
                {/* Scanner Overlay Effects */}
                <div className="absolute inset-0 border border-white/10 rounded-[2rem] pointer-events-none" />
                <div className="absolute top-1/3 left-0 w-full h-[1px] bg-cyan-400/30 shadow-[0_0_30px_rgba(34,211,238,0.5)] pointer-events-none mix-blend-screen" />
                
                {/* HUD Elements on the image */}
                <div className="absolute top-8 right-8 flex items-center gap-2 pointer-events-none bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="font-mono text-[10px] text-cyan-400 tracking-widest uppercase">{t("landing.chapter4.liveScan")}</span>
                </div>
                
                {/* Reticle brackets */}
                <div className="absolute bottom-8 left-8 pointer-events-none opacity-50">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 15V0H15" stroke="rgba(34,211,238,0.8)" strokeWidth="1.5"/>
                    <path d="M40 15V0H25" stroke="rgba(34,211,238,0.8)" strokeWidth="1.5"/>
                    <path d="M0 25V40H15" stroke="rgba(34,211,238,0.8)" strokeWidth="1.5"/>
                    <path d="M40 25V40H25" stroke="rgba(34,211,238,0.8)" strokeWidth="1.5"/>
                  </svg>
                </div>
              </div>
            </FadeIn>
          </div>
          
        </div>
      </section>

      {/* CHAPTER 05 & 06: PEOPLE & CONDITIONS (References 07 & 08) */}
      <section className="py-32 px-6 lg:px-24 bg-[#FAF9F6] dark:bg-[#0B0C0A] relative">
        <div className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03] pointer-events-none bg-cover bg-center" style={{ backgroundImage: "url('/src/assets/ref_08.jpg')" }} />
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 md:gap-24 items-center relative z-10">
          <div className="order-2 md:order-1 flex flex-col justify-center">
            <FadeIn>
              <h2 className="font-display text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight uppercase mb-8">
                {t("landing.chapter5.title")}
              </h2>
              <p className="text-xl text-muted-foreground font-light leading-relaxed max-w-md">
                {t("landing.chapter5.desc")}
              </p>
            </FadeIn>
          </div>
          <div className="order-1 md:order-2">
            <ImageEntry 
              src="/src/assets/ref_07.jpg"
              alt="Indian Farmer" 
              className="w-full aspect-[3/4] rounded-xl" 
              fallback={<div className="w-full h-full bg-gradient-to-tr from-[#D4A373]/20 via-[#CCD5AE]/20 to-[#FAEDCD]/20 dark:from-[#4A3B2C] dark:via-[#3A4A33] dark:to-[#1A1C19] flex items-center justify-center text-black/30 dark:text-white/30 relative"><div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E')" }} /><span className="font-mono uppercase tracking-widest text-xs z-10 font-semibold mix-blend-overlay">{t("landing.chapter5.ref")}</span></div>} 
            />
          </div>
        </div>
      </section>

      {/* CHAPTER 08: INDIA (References 04 & 06) */}
      <section className="py-40 px-6 lg:px-24 bg-[#E8E4D9] dark:bg-[#111310] relative overflow-hidden flex items-center min-h-[90vh]">
        
        {/* Background Map with Vignette */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 opacity-40 mix-blend-multiply dark:mix-blend-screen bg-cover bg-center" style={{ backgroundImage: "url('/src/assets/ref_04.jpg')" }} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#E8E4D9_80%)] dark:bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#111310_80%)] pointer-events-none" />
        </div>
        
        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col md:flex-row items-center gap-12 lg:gap-24">
          
          {/* Left Text */}
          <div className="w-full md:w-1/2 flex flex-col items-start text-left">
            <FadeIn>
              <div className="inline-block border border-[#2A4035]/30 dark:border-white/20 rounded-full px-4 py-1.5 mb-8 backdrop-blur-sm">
                <span className="font-mono text-xs uppercase tracking-widest text-[#2A4035] dark:text-white/80">{t("landing.chapter8.label")}</span>
              </div>
              
              <h2 
                className="font-display text-7xl md:text-8xl lg:text-[7rem] font-extrabold leading-[0.85] tracking-tighter uppercase mb-10 text-[#1A2E20] dark:text-[#E8E4D9]"
                dangerouslySetInnerHTML={{ __html: t("landing.chapter8.title") }}
              />
              
              <p className="text-xl md:text-2xl text-[#2A4035]/80 dark:text-[#E8E4D9]/70 font-light max-w-lg mb-12">
                It is thousands of landscapes, climates, and decisions. Step into the {t("landing.chapter3.value2")} to explore the diverse intelligence of the nation.
              </p>
              
              <Button asChild variant="outline" className="rounded-full bg-[#1A2E20] dark:bg-white border-none text-white dark:text-[#1A2E20] hover:bg-primary dark:hover:bg-primary hover:text-white px-10 h-16 font-mono text-sm uppercase tracking-widest transition-all hover:scale-105 shadow-2xl hover:shadow-primary/30">
                <Link to="/atlas">{t("landing.chapter8.btn")} <ArrowRight className="ml-3 h-5 w-5" /></Link>
              </Button>
            </FadeIn>
          </div>

          {/* Right Floating Visuals */}
          <div className="w-full md:w-1/2 relative h-[500px] lg:h-[600px] flex items-center justify-center">
            <FadeIn delay={0.2} className="relative z-20 w-3/4 max-w-sm">
              {/* Floating Image 06 */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700 bg-white dark:bg-[#1A1C19] p-3">
                <div className="aspect-[4/5] rounded-xl overflow-hidden relative group">
                  <img src="/src/assets/ref_06.jpg" alt="Aerial Fields" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-700" />
                  
                  {/* Overlay Coordinates */}
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                    <span className="font-mono text-[10px] text-white tracking-widest uppercase bg-black/40 backdrop-blur-md px-2 py-1 rounded">21.1458° N</span>
                    <span className="font-mono text-[10px] text-white tracking-widest uppercase bg-black/40 backdrop-blur-md px-2 py-1 rounded">79.0882° E</span>
                  </div>
                </div>
              </div>
            </FadeIn>
            
            {/* Decorative abstract circle behind */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] max-w-[600px] aspect-square rounded-full border-[1px] border-[#2A4035]/20 dark:border-white/10 border-dashed animate-[spin_60s_linear_infinite] pointer-events-none z-10" />
          </div>
          
        </div>
      </section>

      {/* CHAPTER 09: GROWTH (Reference 10) */}
      <section className="py-40 px-6 lg:px-24 bg-[#0A100D] text-white flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-40 pointer-events-none bg-cover bg-center mix-blend-luminosity" style={{ backgroundImage: "url('/src/assets/ref_10.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <p className="font-mono text-sm uppercase tracking-widest text-primary mb-8">{t("landing.chapter9.label")}</p>
            <h2 
              className="font-display text-6xl md:text-9xl font-extrabold leading-[0.85] tracking-tighter uppercase mb-16"
              dangerouslySetInnerHTML={{ __html: t("landing.chapter9.title") }}
            />
            <Button asChild size="lg" className="rounded-full bg-primary hover:bg-primary/80 text-white px-10 h-16 font-mono text-sm uppercase tracking-widest">
              <Link to={isAuthenticated ? "/dashboard" : "/signup"}>{t("landing.exploreBtn")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </FadeIn>
        </div>
      </section>

    </div>
  );
};

export default Index;
