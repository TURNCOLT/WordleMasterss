import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader, setResponseStatus } from "@tanstack/react-start/server";
import { createAuthedSupabase, supabase } from "@/lib/supabase";

export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    if (typeof window === "undefined") return next();
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(({ next }) => {
    const authHeader = getRequestHeader("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    return next({ context: { token, getSupabase: () => createAuthedSupabase(token) } });
  });

export const base44RequestMiddleware = createMiddleware({ type: "request" }).server(({ next }) => next());

export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, context }) => {
  if (!context.token) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  const sb = context.getSupabase();
  const { data, error } = await sb.auth.getUser(context.token);
  if (error || !data?.user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  return next({ context: { user: data.user, sb } });
});
