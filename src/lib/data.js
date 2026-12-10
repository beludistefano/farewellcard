import { useEffect, useState } from "react";
import { config } from "../config";

const TYPE_ALIASES = {
  message: "message",
  messages: "message",
  award: "award",
  awards: "award",
  skill: "skill",
  skills: "skill",
  memory: "memory",
  memories: "memory",
};

export function normalizeType(type) {
  return (
    TYPE_ALIASES[
      String(type ?? "")
        .trim()
        .toLowerCase()
    ] ?? null
  );
}

export function uniqueNames(names) {
  const seen = new Set();
  return names
    .map((n) => String(n ?? "").trim())
    .filter((n) => {
      const key = n.toLowerCase();
      if (!n || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function cleanEntries(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((e, i) => ({
      id: e.id != null ? String(e.id) : `entry-${i}`,
      owner: String(e.owner ?? "").trim(),
      type: normalizeType(e.type),
      value: typeof e.value === "string" ? e.value : String(e.value ?? ""),
      image: typeof e.image === "string" && e.image.trim() ? e.image.trim() : null,
      imageAlt: typeof e.imageAlt === "string" ? e.imageAlt : "",
    }))
    .filter((e) => e.owner && e.type && e.value.trim());
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Couldn't load ${url} (${res.status})`);
  return res.json();
}

let request = null;

/**
 * Single place that loads data. When you move to a real database,
 * only this function needs to change.
 */
export function loadFarewellData() {
  if (!request) {
    request = Promise.all([getJson(config.entriesUrl), getJson(config.employeesUrl)])
      .then(([entries, employees]) => ({
        entries: cleanEntries(entries),
        employees: Array.isArray(employees) ? uniqueNames(employees) : [],
      }))
      .catch((err) => {
        request = null; // allow retry
        throw err;
      });
  }
  return request;
}

export function useFarewellData() {
  const [state, setState] = useState({ status: "loading", data: null, error: null });

  useEffect(() => {
    let active = true;
    loadFarewellData()
      .then((data) => active && setState({ status: "ready", data, error: null }))
      .catch((error) => active && setState({ status: "error", data: null, error }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}

/** Resolves image paths: full URLs pass through; relative paths resolve to /public. */
export function assetUrl(path) {
  if (!path) return null;
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:") || path.startsWith("/")) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\.\//, "")}`;
}
