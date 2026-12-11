import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import portrait from "@/assets/portrait.jpg.asset.json";
import mePhoto from "@/assets/arnish_de.jpg.asset.json";
import { getContent } from "@/lib/content.functions";
import type { SiteContent, Project } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Arnish De — Graphic Designer" },
      { name: "description", content: "Bold posters, brand identities and editorial design by Arnish De." },
      { property: "og:title", content: "Arnish De — Graphic Designer" },
      { property: "og:description", content: "Bold posters, brand identities and editorial design by Arnish De." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: () => getContent(),
  component: Index,
  errorComponent: () => <div className="p-10">This page didn't load.</div>,
  notFoundComponent: () => <div className="p-10">Not found</div>,
});

/* Pointer position as CSS vars (-1..1) on <html>, smoothed with rAF — no React re-renders. */
function usePointerVars() {
  useEffect(() => {
    const root = document.documentElement;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      root.style.setProperty("--mx", x.toFixed(4));
      root.style.setProperty("--my", y.toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.addEventListener("pointermove", move);
      raf = requestAnimationFrame(tick);
    }
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
}

const depth = (dx: number, dy: number, extra = ""): CSSProperties => ({
  transform: `translate3d(calc(var(--mx, 0) * ${dx}px), calc(var(--my, 0) * ${dy}px), 0) ${extra}`,
});

function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [big, setBig] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const t = (e.target as HTMLElement).closest<HTMLElement>("a,button,[data-cursor]");
      setBig(!!t);
      setLabel(t?.dataset["cursor"] ?? "");
    };
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] hidden [@media(pointer:fine)]:block">
      <div ref={ring} className="absolute left-0 top-0">
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full border border-primary transition-all duration-300 flex items-center justify-center font-display text-xs uppercase tracking-widest text-primary-foreground ${big ? "h-20 w-20 bg-primary mix-blend-normal" : "h-9 w-9"}`}
        >
          {big && label}
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0">
        <div className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ${big ? "opacity-0" : ""}`} />
      </div>
    </div>
  );
}

function Magnetic({ children, className = "", ...rest }: { children: ReactNode; className?: string; href: string; "data-cursor"?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <a
      ref={ref}
      {...rest}
      className={`inline-block transition-transform duration-200 ease-out ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        e.currentTarget.style.transform = `translate(${dx * 0.3}px, ${dy * 0.4}px)`;
      }}
      onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }}
    >
      {children}
    </a>
  );
}

/* Letters hop away from the pointer on hover. */
function Scatter({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex ${className}`} aria-label={text}>
      {text.split("").map((c, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block transition-transform duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] hover:-translate-y-[0.12em] hover:rotate-[-6deg] hover:text-secondary"
        >
          {c}
        </span>
      ))}
    </span>
  );
}

function Hero({ c }: { c: SiteContent }) {
  return (
    <section className="grain relative isolate flex min-h-screen items-center overflow-hidden bg-ink" style={{ backgroundImage: "var(--hero-glow)" }}>
      {/* Portrait */}
      <div className="absolute inset-y-0 right-0 w-full md:w-[58%]" style={depth(-18, -12)}>
        <img
          src={portrait.url}
          alt="Illustrated portrait of Arnish De with red and pink overlays"
          fetchPriority="high"
          className="h-full w-full object-cover object-center opacity-60 md:opacity-100 [mask-image:linear-gradient(to_right,transparent,black_30%)]"
        />
      </div>
      {/* Floating colour blocks at different depths */}
      <div className="pointer-events-none absolute right-[8%] top-[10%] h-40 w-24 bg-secondary mix-blend-multiply md:h-72 md:w-40" style={depth(50, 35)} />
      <div className="pointer-events-none absolute bottom-[12%] right-[30%] h-24 w-24 bg-primary mix-blend-screen opacity-70 md:h-40 md:w-40" style={depth(-70, -50)} />
      <div className="pointer-events-none absolute bottom-[4%] right-[2%] h-28 w-20 bg-secondary mix-blend-multiply" style={depth(90, 60)} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-12">
        <p className="animate-rise mb-6 font-sans text-sm uppercase tracking-[0.4em] text-muted-foreground">{c.name} — {c.tagline}</p>
        <h1 className="font-display uppercase leading-[0.85] italic" style={{ transform: "skewX(-8deg)" }}>
          {(["Graphic", "Design"] as const).map((word, wi) => (
            <span key={word} className="relative block overflow-visible">
              {/* outline echo lagging behind */}
              <span aria-hidden className="text-outline absolute left-0 top-0 text-[22vw] md:text-[13vw]" style={depth(26, 18, "translate(0.06em, 0.05em)")}>
                {word}
              </span>
              <span className="animate-rise relative block text-[22vw] text-primary md:text-[13vw]" style={{ animationDelay: `${0.15 + wi * 0.15}s` }}>
                <span style={depth(-8, -6)} className="inline-block">
                  <Scatter text={word} />
                </span>
              </span>
            </span>
          ))}
        </h1>
        {/* tape pieces */}
        <div className="tape pointer-events-none absolute left-[42%] top-[12%] hidden h-16 w-48 rotate-[-4deg] md:block" style={depth(30, 20, "rotate(-4deg)")} />
        <div className="tape pointer-events-none absolute left-[2%] top-[60%] hidden h-20 w-44 rotate-[8deg] md:block" style={depth(-24, 16, "rotate(8deg)")} />

        <div className="animate-rise mt-12 flex flex-wrap items-center gap-6" style={{ animationDelay: "0.6s" }}>
          <Magnetic href="#work" data-cursor="View" className="bg-primary px-8 py-4 font-display text-xl uppercase tracking-wide text-primary-foreground">
            See the work
          </Magnetic>
          <Magnetic href="#contact" data-cursor="Hi!" className="border border-foreground/40 px-8 py-4 font-display text-xl uppercase tracking-wide">
            Say hello
          </Magnetic>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 z-10 font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground md:left-12">Scroll ↓ · move your mouse</div>
    </section>
  );
}

function Marquee() {
  const items = ["Posters", "Branding", "Editorial", "Typography", "Album Art", "Illustration"];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-border bg-primary py-5 text-primary-foreground" style={{ transform: "rotate(-2deg) scale(1.05)" }}>
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-display text-5xl uppercase italic">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">{t}<span className="text-secondary">✦</span></span>
        ))}
      </div>
    </div>
  );
}

const tones = ["bg-primary text-primary-foreground", "bg-secondary text-secondary-foreground", "bg-accent text-accent-foreground", "bg-card text-card-foreground"];

function TiltCard({ p, i }: { p: Project; i: number }) {
  const tone = tones[i % tones.length] ?? "";
  return (
    <a
      href="#contact"
      data-cursor="Open"
      className={`group relative flex aspect-[4/5] flex-col justify-between overflow-hidden p-8 transition-transform duration-300 ease-out [transform-style:preserve-3d] ${tone}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        e.currentTarget.style.transform = `perspective(900px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) scale(1.02)`;
        e.currentTarget.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
        e.currentTarget.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      }}
      onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }}
    >
      {p.imageUrl && (
        <>
          <img src={p.imageUrl} alt={p.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/20 to-transparent" />
        </>
      )}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(circle at var(--gx) var(--gy), oklch(1 0 0 / 0.35), transparent 45%)" }} />
      <div className={`relative flex justify-between font-sans text-sm uppercase tracking-widest opacity-80 ${p.imageUrl ? "text-foreground" : ""}`}>
        <span>0{i + 1}</span><span>{p.year}</span>
      </div>
      <div className="font-display text-[5rem] leading-none uppercase italic opacity-20 transition-transform duration-500 group-hover:translate-x-4 group-hover:opacity-40" aria-hidden>
        {p.imageUrl ? "" : p.title.split(" ")[0]}
      </div>
      <div className={`relative ${p.imageUrl ? "text-foreground" : ""}`} style={{ transform: "translateZ(40px)" }}>
        <h3 className="font-display text-4xl uppercase">{p.title}</h3>
        <p className="mt-1 font-sans text-sm opacity-80">{p.kind}</p>
      </div>
    </a>
  );
}

function Work({ projects }: { projects: Project[] }) {
  return (
    <section id="work" className="mx-auto max-w-7xl px-6 py-32 md:px-12">
      <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display text-7xl uppercase italic md:text-9xl"><Scatter text="Selected" /> <span className="text-outline"><Scatter text="Work" /></span></h2>
        <p className="max-w-sm font-sans text-muted-foreground">Loud colour, heavy type, and a little chaos. Hover the cards — they lean in.</p>
      </div>
      <div className="grid gap-8 sm:grid-cols-2">
        {projects.map((p, i) => (
          <div key={p.id} className={i % 2 ? "sm:mt-24" : ""}><TiltCard p={p} i={i} /></div>
        ))}
      </div>
    </section>
  );
}

function About({ c }: { c: SiteContent }) {
  return (
    <section className="relative overflow-hidden border-t border-border py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-[1fr_1.4fr] md:px-12">
        <div className="relative aspect-square overflow-hidden" data-cursor="Hey">
          <img src={mePhoto.url} alt={`Photo of ${c.name}`} loading="lazy" className="h-full w-full object-cover object-top grayscale transition duration-700 hover:grayscale-0" style={depth(-10, -10, "scale(1.1)")} />
        </div>
        <div className="flex flex-col justify-center">
          <p className="font-sans text-sm uppercase tracking-[0.4em] text-primary">About</p>
          <p className="mt-6 font-display text-4xl uppercase leading-tight md:text-6xl">
            {c.about.split(" ").map((w, i) => (
              <span key={i} className={`hover-jitter inline-block ${i % 5 === 3 ? "text-primary" : ""}`}>{w}&nbsp;</span>
            ))}
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 font-sans">
            {[[c.experience, "Years"], [c.projectsCount, "Projects"], [c.extraStatValue, c.extraStatLabel]].map(([n, l]) => (
              <div key={l} className="border-t border-border pt-4">
                <div className="font-display text-5xl text-primary">{n}</div>
                <div className="text-sm uppercase tracking-widest text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact({ c }: { c: SiteContent }) {
  return (
    <section id="contact" className="grain relative overflow-hidden bg-ink py-40 text-center" style={{ backgroundImage: "var(--hero-glow)" }}>
      <p className="font-sans text-sm uppercase tracking-[0.4em] text-muted-foreground">Got a project?</p>
      <h2 className="mt-6 font-display text-[18vw] uppercase italic leading-none md:text-[11vw]">
        <Magnetic href={`mailto:${c.email}`} data-cursor="Mail" className="text-primary">
          Let’s talk
        </Magnetic>
      </h2>
      <div className="mt-12 flex justify-center gap-8 font-sans text-sm uppercase tracking-widest">
        {c.socials.filter((s) => s.url && s.label).map((s) => (
          <Magnetic key={s.label} href={s.url} className="hover:text-primary">{s.label}</Magnetic>
        ))}
      </div>
      <p className="mt-24 font-sans text-xs text-muted-foreground">© 2026 {c.name}</p>
    </section>
  );
}

function Index() {
  const c = Route.useLoaderData();
  usePointerVars();
  return (
    <main className="bg-background text-foreground">
      <Cursor />
      <nav className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 mix-blend-difference md:px-12">
        <a href="#" className="font-display text-2xl uppercase italic">A.De</a>
        <div className="flex gap-6 font-sans text-sm uppercase tracking-widest">
          <a href="#work" className="hover:text-primary">Work</a>
          <a href="#contact" className="hover:text-primary">Contact</a>
        </div>
      </nav>
      <Hero c={c} />
      <div className="py-10"><Marquee /></div>
      <Work projects={c.projects} />
      <About c={c} />
      <Contact c={c} />
    </main>
  );
}
