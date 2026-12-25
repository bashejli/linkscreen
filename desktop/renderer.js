const { SUPABASE_URL, SUPABASE_KEY, WEB_URL } = window.CONFIG;
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
const $ = (id) => document.getElementById(id);
const channel = client.channel(`ls-${code}`);
let current = null;

$("host").textContent = new URL(WEB_URL).host;

const send = (payload) => channel.send({ type: "broadcast", event: "signal", payload });

const waitIce = (pc) =>
  new Promise((done) => {
    if (pc.iceGatheringState === "complete") return done();
    pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && done());
    setTimeout(done, 2000);
  });

function stop(notify = true) {
  if (!current) return;
  if (notify) send({ kind: "bye", id: current.id });
  current.pc?.close();
  current.stream?.getTracks().forEach((t) => t.stop());
  current = null;
  $("stop").hidden = true;
  $("status").textContent = "Ready to connect.";
}

async function start(session) {
  const sourceId = await window.mv.source();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      mandatory: {
        chromeMediaSource: "desktop",
        chromeMediaSourceId: sourceId,
        maxWidth: 1920,
        maxHeight: 1080,
        maxFrameRate: 60,
      },
    },
  });
  if (current !== session) return stream.getTracks().forEach((t) => t.stop());

  const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  Object.assign(session, { pc, stream });
  const sender = pc.addTrack(stream.getVideoTracks()[0], stream);
  pc.onconnectionstatechange = async () => {
    if (current !== session) return;
    if (pc.connectionState === "connected") {
      $("status").textContent = "Device connected.";
      const params = sender.getParameters();
      if (params.encodings?.length) {
        params.encodings[0].maxBitrate = 10_000_000;
        await sender.setParameters(params);
      }
    }
    if (pc.connectionState === "failed") stop();
  };
  await pc.setLocalDescription(await pc.createOffer());
  await waitIce(pc);
  send({ kind: "offer", id: session.id, sdp: pc.localDescription });
}

channel
  .on("broadcast", { event: "signal" }, async ({ payload }) => {
    const { kind, id } = payload;
    if (kind === "join") {
      if (current) return send({ kind: "reject", id });
      const session = (current = { id });
      send({ kind: "wait", id });
      const ok = await window.mv.approve(payload.device);
      if (current !== session) return;
      if (!ok) {
        send({ kind: "reject", id });
        current = null;
        return;
      }
      $("stop").hidden = false;
      $("status").textContent = "Connecting…";
      start(session).catch((e) => {
        stop();
        $("status").textContent = `Error: ${e.message}`;
      });
    }
    if (current?.id !== id) return;
    if (kind === "answer") await current.pc.setRemoteDescription(payload.sdp);
    if (kind === "bye") stop(false);
  })
  .subscribe(async (state) => {
    if (state !== "SUBSCRIBED") return;
    $("code").textContent = code;
    $("qr").src = await window.mv.qr(`${WEB_URL}/?c=${code}`);
    $("status").textContent = "Ready to connect.";
  });

$("stop").onclick = () => stop();