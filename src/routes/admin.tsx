import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import { adminLogin, adminLogout, adminStatus, getContent, saveContent, uploadImage } from "@/lib/content.functions";
import type { Project, SiteContent } from "@/lib/content";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Arnish De" },
      { name: "description", content: "Edit portfolio content." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin — Arnish De" },
      { property: "og:description", content: "Edit portfolio content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async () => {
    const [status, content] = await Promise.all([adminStatus(), getContent()]);
    return { admin: status.admin, content };
  },
  component: AdminPage,
  errorComponent: ({ error }) => <div className="p-10">{error instanceof Error ? error.message : "Error"}</div>,
  notFoundComponent: () => <div className="p-10">Not found</div>,
});

const input = "w-full border border-input bg-muted px-3 py-2 font-sans text-sm text-foreground outline-hidden focus:border-primary";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function AdminPage() {
  const { admin, content } = Route.useLoaderData();
  return admin ? <Editor initial={content} /> : <Login />;
}

function Login() {
  const router = useRouter();
  const login = useServerFn(adminLogin);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6" style={{ backgroundImage: "var(--hero-glow)" }}>
      <form
        className="w-full max-w-sm space-y-5 border border-border bg-card p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const password = String(new FormData(e.currentTarget).get("password") ?? "");
          const r = await login({ data: { password } });
          setBusy(false);
          if (r.ok) await router.invalidate();
          else setError(true);
        }}
      >
        <h1 className="font-display text-4xl uppercase italic text-primary">Admin</h1>
        <Field label="Password">
          <input name="password" type="password" autoComplete="current-password" className={input} required />
        </Field>
        {error && <p className="font-sans text-sm text-destructive">Wrong password</p>}
        <button disabled={busy} className="w-full bg-primary py-3 font-display text-lg uppercase text-primary-foreground disabled:opacity-60">
          {busy ? "Checking…" : "Log in"}
        </button>
        <Link to="/" className="block text-center font-sans text-xs text-muted-foreground hover:text-primary">← Back to site</Link>
      </form>
    </main>
  );
}

function Editor({ initial }: { initial: SiteContent }) {
  const router = useRouter();
  const save = useServerFn(saveContent);
  const logout = useServerFn(adminLogout);
  const upload = useServerFn(uploadImage);
  const [c, setC] = useState<SiteContent>(initial);
  const [status, setStatus] = useState("");
  const set = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => setC((p) => ({ ...p, [k]: v }));
  const setProject = (i: number, patch: Partial<Project>) =>
    set("projects", c.projects.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  return (
    <main className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-5xl uppercase italic text-primary">Edit portfolio</h1>
          <div className="flex gap-3 font-sans text-sm">
            <Link to="/" className="border border-border px-4 py-2 hover:text-primary">View site</Link>
            <button className="border border-border px-4 py-2 hover:text-primary" onClick={async () => { await logout(); await router.invalidate(); }}>Log out</button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <Field label="Name"><input className={input} value={c.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Tagline (above the big title)"><input className={input} value={c.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
          <Field label="Email"><input className={input} value={c.email} onChange={(e) => set("email", e.target.value)} /></Field>
          <Field label="Years of experience"><input className={input} value={c.experience} onChange={(e) => set("experience", e.target.value)} /></Field>
          <Field label="Projects count"><input className={input} value={c.projectsCount} onChange={(e) => set("projectsCount", e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Third stat value"><input className={input} value={c.extraStatValue} onChange={(e) => set("extraStatValue", e.target.value)} /></Field>
            <Field label="Third stat label"><input className={input} value={c.extraStatLabel} onChange={(e) => set("extraStatLabel", e.target.value)} /></Field>
          </div>
          <div className="md:col-span-2">
            <Field label="About text"><textarea rows={4} className={input} value={c.about} onChange={(e) => set("about", e.target.value)} /></Field>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-3xl uppercase">Social links</h2>
          {c.socials.map((s, i) => (
            <div key={i} className="grid grid-cols-[8rem_minmax(0,1fr)_auto] gap-2">
              <input className={input} placeholder="Instagram" value={s.label} onChange={(e) => set("socials", c.socials.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <input className={input} placeholder="https://instagram.com/you" value={s.url} onChange={(e) => set("socials", c.socials.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
              <button className="px-3 text-destructive" onClick={() => set("socials", c.socials.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ))}
          <button className="border border-border px-4 py-2 font-sans text-sm hover:text-primary" onClick={() => set("socials", [...c.socials, { label: "", url: "" }])}>+ Add link</button>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-3xl uppercase">Work</h2>
          {c.projects.map((p, i) => (
            <div key={p.id} className="grid gap-3 border border-border bg-card p-4 md:grid-cols-[8rem_minmax(0,1fr)]">
              <div className="space-y-2">
                <div className="aspect-[4/5] w-full overflow-hidden bg-muted">
                  {p.imageUrl && <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />}
                </div>
                <label className="block cursor-pointer text-center font-sans text-xs text-primary">
                  {p.imageUrl ? "Change image" : "Add image"}
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setStatus("Uploading…");
                    try {
                      const fd = new FormData(); fd.append("file", f);
                      const r = await upload({ data: fd });
                      setProject(i, { imagePath: r.path, imageUrl: r.url });
                      setStatus("Image uploaded — remember to save");
                    } catch { setStatus("Upload failed"); }
                  }} />
                </label>
                {p.imagePath && (
                  <button className="block w-full text-center font-sans text-xs text-muted-foreground" onClick={() => setC((prev) => ({ ...prev, projects: prev.projects.map((x, j) => { if (j !== i) return x; const { imagePath: _a, imageUrl: _b, ...rest } = x; return rest; }) }))}>Remove image</button>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Field label="Title"><input className={input} value={p.title} onChange={(e) => setProject(i, { title: e.target.value })} /></Field>
                <Field label="Type"><input className={input} value={p.kind} onChange={(e) => setProject(i, { kind: e.target.value })} /></Field>
                <Field label="Year"><input className={input} value={p.year} onChange={(e) => setProject(i, { year: e.target.value })} /></Field>
                <div className="flex gap-3 font-sans text-xs sm:col-span-3">
                  <button disabled={i === 0} className="disabled:opacity-30" onClick={() => { const a = [...c.projects]; const t = a[i - 1]; const cur = a[i]; if (t && cur) { a[i - 1] = cur; a[i] = t; set("projects", a); } }}>↑ Up</button>
                  <button disabled={i === c.projects.length - 1} className="disabled:opacity-30" onClick={() => { const a = [...c.projects]; const t = a[i + 1]; const cur = a[i]; if (t && cur) { a[i + 1] = cur; a[i] = t; set("projects", a); } }}>↓ Down</button>
                  <button className="ml-auto text-destructive" onClick={() => set("projects", c.projects.filter((_, j) => j !== i))}>Delete project</button>
                </div>
              </div>
            </div>
          ))}
          <button className="border border-border px-4 py-2 font-sans text-sm hover:text-primary" onClick={() => set("projects", [...c.projects, { id: crypto.randomUUID().slice(0, 8), title: "New project", kind: "", year: String(new Date().getFullYear()) }])}>+ Add project</button>
        </section>

        <div className="sticky bottom-4 flex items-center gap-4 border border-border bg-card p-4">
          <button
            className="bg-primary px-8 py-3 font-display text-lg uppercase text-primary-foreground"
            onClick={async () => {
              setStatus("Saving…");
              try {
                const projects = c.projects.map(({ imageUrl: _u, ...rest }) => rest);
                await save({ data: { ...c, projects } });
                setStatus("Saved ✓");
                await router.invalidate();
              } catch { setStatus("Could not save — check the fields"); }
            }}
          >
            Save changes
          </button>
          <span className="font-sans text-sm text-muted-foreground">{status}</span>
        </div>
      </div>
    </main>
  );
}
