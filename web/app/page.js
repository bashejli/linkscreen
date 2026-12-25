"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const waitIce = (pc) =>
  new Promise((done) => {
    if (pc.iceGatheringState === "complete") return done();
    pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && done());
    setTimeout(done, 2000);
  });

export default function Home() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const video = useRef(null);
  const box = useRef(null);
  const session = useRef(null);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (c) setCode(c.replace(/\D/g, "").slice(0, 6));
    const leave = () => stop("");
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, []);

  function send(payload) {
    const s = session.current;
    if (s) s.channel.send({ type: "broadcast", event: "signal", payload: { ...payload, id: s.id } });
  }

  function stop(message) {
    const s = session.current;
    if (s) {
      send({ kind: "bye" });
      session.current = null;
      clearTimeout(s.timer);
      s.pc?.close();
      supabase.removeChannel(s.channel);
    }
    setStatus(message);
    setBusy(false);
    setLive(false);
  }

  function connect() {
    setBusy(true);
    setStatus("Po kërkoj kompjuterin…");
    const id = Math.random().toString(36).slice(2);
    const channel = supabase.channel(`mv-${code}`);
    const s = { id, channel };
    session.current = s;

    channel
      .on("broadcast", { event: "signal" }, async ({ payload }) => {
        if (payload.id !== id || session.current !== s) return;
        if (payload.kind === "wait") {
          clearTimeout(s.timer);
          setStatus("Prano lidhjen në kompjuter.");
        }
        if (payload.kind === "reject") stop("Kompjuteri e refuzoi ose është i zënë.");
        if (payload.kind === "bye") stop("Kompjuteri e mbylli lidhjen.");
        if (payload.kind === "offer") {
          const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
          s.pc = pc;
          pc.ontrack = (e) => {
            video.current.srcObject = e.streams[0];
            video.current.play().catch(() => {});
            setLive(true);
          };
          pc.onconnectionstatechange = () => {
            if (pc.connectionState === "failed") stop("Lidhja dështoi. Sigurohu që të dyja janë në të njëjtin Wi-Fi.");
          };
          await pc.setRemoteDescription(payload.sdp);
          await pc.setLocalDescription(await pc.createAnswer());
          await waitIce(pc);
          send({ kind: "answer", sdp: pc.localDescription });
        }
      })
      .subscribe((state) => {
        if (state !== "SUBSCRIBED") return;
        const device = navigator.userAgent.match(/iPhone|iPad|Android|Windows|Mac/)?.[0] || "Pajisje";
        send({ kind: "join", device });
        s.timer = setTimeout(() => stop("Nuk u gjet. Kontrollo kodin dhe hap MultiView në PC."), 8000);
      });
  }

  function fullscreen() {
    if (box.current.requestFullscreen) box.current.requestFullscreen();
    else alert("Në iPhone: Share → Add to Home Screen, pastaj hape prej aty.");
  }

  return (
    <>
      <main>
        <h1>MultiView</h1>
        <p>Shkruaj kodin që shfaqet në kompjuter.</p>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          placeholder="000000"
          aria-label="Kodi i lidhjes"
        />
        <button onClick={connect} disabled={code.length !== 6 || busy}>Lidhu</button>
        <p role="status">{status}</p>
      </main>
      <div ref={box} className={live ? "screen" : "hidden"}>
        <video ref={video} autoPlay playsInline muted />
        <div className="bar">
          <button onClick={fullscreen}>Fullscreen</button>
          <button onClick={() => stop("U shkëpute.")}>Shkëputu</button>
        </div>
      </div>
    </>
  );
}