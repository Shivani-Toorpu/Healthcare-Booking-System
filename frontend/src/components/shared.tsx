import { useState, useEffect } from "react";
import API, { message } from "../api/axios";
import Navbar from "./common/Navbar";

export function useData<T>(url: string) {
  const [record, set] = useState<{ key: string; data?: T; error?: string }>();
  const [revision, refresh] = useState(0);
  const key = url + "#" + revision;
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    API.get<T>(url, { signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) set({ key, data: r.data });
      })
      .catch((e) => {
        if (!controller.signal.aborted) set({ key, error: message(e) });
      });
    return () => controller.abort();
  }, [url, key]);
  return {
    ...(record?.key === key ? record : {}),
    loading: Boolean(url) && record?.key !== key,
    reload: () => refresh((x) => x + 1),
  };
}
export function useAction() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  async function run(task: () => Promise<void>, text = "") {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await task();
      setSuccess(text);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return { busy, run, error, success };
}
export function Page({
  title,
  error,
  success,
  children,
}: {
  title: string;
  error?: string;
  success?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="page-content booking">
        <h1>{title}</h1>
        {error && (
          <p role="alert" className="alert alert-error">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="alert alert-success">
            {success}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
