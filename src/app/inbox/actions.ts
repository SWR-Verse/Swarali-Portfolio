"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { ADMIN_COOKIE, isAdmin, makeToken, passwordMatches } from "@/lib/auth";
import { ready, sql } from "@/lib/db";

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    redirect("/inbox?e=1");
  }
  const { value, maxAge } = makeToken();
  (await cookies()).set(ADMIN_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  redirect("/inbox");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/inbox");
}

async function guard() {
  if (!(await isAdmin())) redirect("/inbox");
  await ready();
}

export async function setRead(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  const read = formData.get("read") === "1";
  if (!Number.isFinite(id)) return;
  await sql()`update messages set read_at = ${read ? new Date() : null} where id = ${id}`;
  refresh();
}

export async function removeMessage(formData: FormData) {
  await guard();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql()`delete from messages where id = ${id}`;
  refresh();
}
