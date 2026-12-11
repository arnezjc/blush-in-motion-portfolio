import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { mergeContent, type SiteContent } from "./content";
import { getAdminSession, passwordMatches, requireAdmin } from "./admin.server";

const BUCKET = "work-images";

async function loadContent(): Promise<SiteContent> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("site_content").select("data").eq("id", "main").maybeSingle();
  const content = mergeContent(data?.data);
  const paths = content.projects.map((p) => p.imagePath).filter((p): p is string => !!p);
  if (paths.length) {
    const { data: signed } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 24);
    const map = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
    content.projects = content.projects.map((p) => {
      const url = p.imagePath ? map.get(p.imagePath) : undefined;
      const { imageUrl: _drop, ...rest } = p;
      return url ? { ...rest, imageUrl: url } : rest;
    });
  }
  return content;
}

export const getContent = createServerFn({ method: "GET" }).handler(() => loadContent());

export const adminStatus = createServerFn({ method: "GET" }).handler(async () => {
  const s = await getAdminSession();
  return { admin: !!s.data.admin };
});

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const expected = process.env["ADMIN_PASSWORD"];
    if (!expected) throw new Error("Admin password not set");
    if (!passwordMatches(data.password, expected)) return { ok: false as const };
    const s = await getAdminSession();
    await s.update({ admin: true });
    return { ok: true as const };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const s = await getAdminSession();
  await s.clear();
  return { ok: true as const };
});

const str = (max: number) => z.string().trim().max(max);
const contentSchema = z.object({
  name: str(80), tagline: str(120), about: str(1000), email: str(200),
  experience: str(20), projectsCount: str(20), extraStatValue: str(20), extraStatLabel: str(40),
  socials: z.array(z.object({ label: str(40), url: str(300) })).max(12),
  projects: z.array(z.object({ id: str(40), title: str(80), kind: str(120), year: str(10), imagePath: str(300).optional() })).max(40),
});

export const saveContent = createServerFn({ method: "POST" })
  .inputValidator((d) => contentSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("site_content").upsert({ id: "main", data, updated_at: new Date().toISOString() });
    if (error) throw new Error("Could not save");
    return { ok: true as const };
  });

export const uploadImage = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Expected form data");
    const file = d.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) throw new Error("Pick an image under 10MB");
    return { file };
  })
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ext = data.file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, await data.file.arrayBuffer(), { contentType: data.file.type });
    if (error) throw new Error("Upload failed");
    const { data: signed } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(path, 3600);
    return { path, url: signed?.signedUrl ?? "" };
  });
