import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import panalImg from "@/assets/ruta/panal.jpg";
import heroVideoAsset from "@/assets/ruta/ruta-hero.mp4.asset.json";
import { textos, type Idioma } from "@/data/ui-copy";

/**
 * Hero de La Ruta de la Miel.
 * - Fondo con la fotografía real de panal.
 * - Video documental silenciado, en bucle, con control accesible de pausa.
 * - Efecto sobrio de scroll: el hero se reduce conforme baja la página.
 * - prefers-reduced-motion: imagen estática; video solo al pulsar reproducir.
 */
export function HeroRuta({ idioma = "es" }: { idioma?: Idioma }) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [videoVisible, setVideoVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [motionReady, setMotionReady] = useState(false);
  const copy = textos[idioma];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualizar = () => {
      setReduceMotion(media.matches);
      setMotionReady(true);
      if (media.matches) setVideoVisible(false);
    };
    actualizar();
    media.addEventListener("change", actualizar);
    return () => media.removeEventListener("change", actualizar);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !motionReady) return;
    video.muted = true;
    if (reduceMotion) {
      video.pause();
    } else {
      // Mobile browsers may refuse autoplay; the play button remains available.
      void video.play().catch(() => setReproduciendo(false));
    }
  }, [reduceMotion, motionReady]);

  useEffect(() => {
    if (reduceMotion) return;
    const el = contenedorRef.current;
    if (!el) return;
    let raf = 0;
    const alDesplazar = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const progreso = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
        const escala = 1 - progreso * 0.12;
        const radio = progreso * 28;
        el.style.transform = `scale(${escala})`;
        el.style.transformOrigin = "center top";
        el.style.borderRadius = `${radio}px`;
        el.style.opacity = String(1 - progreso * 0.15);
      });
    };
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", alDesplazar);
    };
  }, [reduceMotion]);

  const alternarReproduccion = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.muted = true;
      void v.play().catch(() => setReproduciendo(false));
    } else {
      v.pause();
    }
  };

  return (
    <div ref={contenedorRef} className="relative overflow-hidden">
      <img
        src={panalImg}
        alt={copy.alt.honeycomb}
        width={1600}
        height={1000}
        className="absolute inset-0 h-full w-full object-cover"
      />
        <video
          ref={videoRef}
          src={heroVideoAsset.url}
          autoPlay={motionReady && !reduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          poster={panalImg}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${videoVisible ? "opacity-100" : "opacity-0"}`}
          onPlaying={() => {
            setVideoVisible(true);
            setReproduciendo(true);
          }}
          onPause={() => setReproduciendo(false)}
          onError={() => {
            setVideoVisible(false);
            setReproduciendo(false);
          }}
        />
      <div
        className="absolute inset-0 bg-gradient-to-t from-cacao/85 via-cacao/30 to-cacao/20"
        aria-hidden="true"
      />

      <div className="relative flex h-[68vh] min-h-[340px] items-end">
        <div className="mx-auto w-full max-w-6xl px-5 pb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-primary-foreground/90">
            {copy.country}
          </p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl leading-[1.05] text-primary-foreground drop-shadow-sm sm:text-5xl md:text-6xl">
            {copy.heroTitle}
          </h1>
          <p className="mt-4 max-w-xl text-base text-primary-foreground/90">{copy.heroSubtitle}</p>
        </div>
      </div>

        <Button
          type="button"
          variant="ghost"
          onClick={alternarReproduccion}
          aria-label={reproduciendo ? copy.pauseVideo : copy.resumeVideo}
          aria-pressed={!reproduciendo}
          className="absolute bottom-4 right-4 h-11 gap-2 rounded-full border border-primary-foreground/40 bg-cacao/60 px-3 py-2 text-xs text-primary-foreground backdrop-blur transition-colors hover:bg-cacao/80 hover:text-primary-foreground"
        >
          {reproduciendo ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {reproduciendo ? copy.pause : copy.play}
        </Button>
    </div>
  );
}
