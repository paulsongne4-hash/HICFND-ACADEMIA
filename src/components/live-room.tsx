"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Salle live WebRTC mesh natif (lot B) : aucun service tiers, aucun lien
// externe. Signalisation par polling serveur /api/live/signal (1,5 s),
// STUN public uniquement (pas de TURN : certains réseaux très fermés
// peuvent empêcher la vidéo entre deux participants).

type Participant = {
  nom: string;
  admin: boolean;
  micro: boolean;
  camera: boolean;
  main: boolean;
  vu: number;
};
type MessageChat = { id: string; nom: string; texte: string; moi: boolean };
type Signal = {
  id: string;
  from_id: string;
  to_id: string;
  type: string;
  payload: Record<string, unknown> | null;
  created_at: string;
};
type Pair = {
  pc: RTCPeerConnection;
  makingOffer: boolean;
  ignoreOffer: boolean;
  polite: boolean;
};

const STUN: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

const btn: React.CSSProperties = {
  border: "1px solid var(--line2, #d8d2c4)",
  background: "#fff",
  color: "var(--navy, #0a1f44)",
  borderRadius: 999,
  padding: "10px 16px",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 14,
};
const btnActif: React.CSSProperties = {
  ...btn,
  background: "var(--navy, #0a1f44)",
  color: "#fff",
  borderColor: "var(--navy, #0a1f44)",
};
const btnDanger: React.CSSProperties = {
  ...btn,
  background: "#8c1d18",
  color: "#fff",
  borderColor: "#8c1d18",
};

function TuileVideo({
  stream,
  nom,
  moi,
  micro,
  camera,
  main,
}: {
  stream: MediaStream | null;
  nom: string;
  moi?: boolean;
  micro: boolean;
  camera: boolean;
  main: boolean;
}) {
  // Ref callback : rebranche le flux à chaque (re)montage de la balise
  // (ex. caméra coupée puis rallumée), pas seulement au changement de flux.
  const brancher = useCallback(
    (el: HTMLVideoElement | null) => {
      if (el && el.srcObject !== stream) el.srcObject = stream;
    },
    [stream],
  );
  return (
    <div
      style={{
        position: "relative",
        background: "#0a1f44",
        borderRadius: 16,
        overflow: "hidden",
        aspectRatio: "16 / 10",
        minWidth: 0,
      }}
    >
      {stream && camera ? (
        <video
          ref={brancher}
          autoPlay
          playsInline
          muted={!!moi}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : (
        <>
          {/* Flux audio quand même lu si la caméra est coupée. */}
          {stream && !moi && (
            <video ref={brancher} autoPlay playsInline style={{ display: "none" }} />
          )}
          <div
            style={{
              height: "100%",
              display: "grid",
              placeItems: "center",
              color: "#f6e3a1",
              fontSize: 34,
              fontWeight: 800,
            }}
            aria-hidden="true"
          >
            {nom.trim().slice(0, 1).toUpperCase() || "?"}
          </div>
        </>
      )}
      <div
        style={{
          position: "absolute",
          left: 10,
          bottom: 10,
          right: 10,
          display: "flex",
          gap: 6,
          alignItems: "center",
          flexWrap: "wrap",
          color: "#fff",
          fontSize: 13,
          fontWeight: 700,
          textShadow: "0 1px 4px rgba(0,0,0,.7)",
        }}
      >
        <span>{nom}{moi ? " (vous)" : ""}</span>
        {!micro && <span aria-label="micro coupé">· micro coupé</span>}
        {main && <span>· main levée</span>}
      </div>
    </div>
  );
}

export default function LiveRoom({
  sessionId,
  titre,
  description,
  admin,
  onQuitter,
  onTermine,
}: {
  sessionId: string;
  titre: string;
  description?: string;
  admin: boolean;
  onQuitter?: () => void;
  onTermine?: () => void;
}) {
  const [phase, setPhase] = useState<
    "pret" | "connexion" | "en_direct" | "retire" | "termine"
  >("pret");
  const [nom, setNom] = useState(admin ? "Administration HICFND" : "");
  const [avis, setAvis] = useState("");
  const [micro, setMicro] = useState(true);
  const [camera, setCamera] = useState(true);
  const [main, setMain] = useState(false);
  const [partage, setPartage] = useState(false);
  const [participants, setParticipants] = useState<Record<string, Participant>>({});
  const [fluxDistants, setFluxDistants] = useState<Record<string, MediaStream>>({});
  const [fluxLocal, setFluxLocal] = useState<MediaStream | null>(null);
  const [messages, setMessages] = useState<MessageChat[]>([]);
  const [texteChat, setTexteChat] = useState("");

  const monId = useRef(
    `p-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
  );
  const nomRef = useRef(nom);
  const etatRef = useRef({ micro: true, camera: true, main: false });
  const pairs = useRef(new Map<string, Pair>());
  const localRef = useRef<MediaStream | null>(null);
  const ecranRef = useRef<MediaStream | null>(null);
  const curseur = useRef(new Date().toISOString());
  const vus = useRef(new Set<string>());
  const actif = useRef(false);

  const envoyer = useCallback(
    async (to: string, type: string, payload: Record<string, unknown> = {}) => {
      try {
        const r = await fetch("/api/live/signal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId, from: monId.current, to, type, payload,
          }),
          keepalive: type === "leave",
        });
        if (r.status === 409 && type !== "leave") {
          setAvis("Ce direct n'est plus en cours.");
        }
        return r.ok;
      } catch {
        return false;
      }
    },
    [sessionId],
  );

  const presence = useCallback(() => {
    void envoyer("*", "presence", {
      nom: nomRef.current,
      admin,
      micro: etatRef.current.micro,
      camera: etatRef.current.camera,
      main: etatRef.current.main,
    });
  }, [envoyer, admin]);

  const majParticipant = useCallback(
    (id: string, p: Partial<Participant>) => {
      setParticipants((prev) => {
        const ancien = prev[id] ?? {
          nom: "Membre", admin: false, micro: true, camera: true,
          main: false, vu: Date.now(),
        };
        return { ...prev, [id]: { ...ancien, ...p, vu: Date.now() } };
      });
    },
    [],
  );

  const fermerPair = useCallback((id: string) => {
    const pair = pairs.current.get(id);
    if (pair) {
      pair.pc.onicecandidate = null;
      pair.pc.ontrack = null;
      pair.pc.onnegotiationneeded = null;
      pair.pc.close();
      pairs.current.delete(id);
    }
    setFluxDistants((prev) => {
      const copie = { ...prev };
      delete copie[id];
      return copie;
    });
  }, []);

  const creerPair = useCallback(
    (idDistant: string): Pair => {
      const existant = pairs.current.get(idDistant);
      if (existant) return existant;
      const pc = new RTCPeerConnection(STUN);
      const pair: Pair = {
        pc,
        makingOffer: false,
        ignoreOffer: false,
        polite: monId.current > idDistant,
      };
      pairs.current.set(idDistant, pair);
      const local = localRef.current;
      if (local && local.getTracks().length) {
        local.getTracks().forEach((t) => pc.addTrack(t, local));
      } else {
        pc.addTransceiver("audio", { direction: "recvonly" });
        pc.addTransceiver("video", { direction: "recvonly" });
      }
      pc.onicecandidate = (e) => {
        if (e.candidate) {
          void envoyer(idDistant, "ice", {
            candidate: e.candidate.toJSON() as unknown as Record<string, unknown>,
          });
        }
      };
      pc.ontrack = (e) => {
        const flux = e.streams[0] ?? new MediaStream([e.track]);
        setFluxDistants((prev) => ({ ...prev, [idDistant]: flux }));
      };
      pc.onnegotiationneeded = async () => {
        try {
          pair.makingOffer = true;
          await pc.setLocalDescription();
          if (pc.localDescription) {
            await envoyer(idDistant, "offer", {
              sdp: pc.localDescription as unknown as Record<string, unknown>,
              nom: nomRef.current, admin,
              micro: etatRef.current.micro, camera: etatRef.current.camera,
            });
          }
        } catch {
          /* renégociation réessayée au prochain changement */
        } finally {
          pair.makingOffer = false;
        }
      };
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed") {
          try { pc.restartIce(); } catch { /* ignore */ }
        }
      };
      return pair;
    },
    [envoyer, admin],
  );

  const nettoyer = useCallback(() => {
    actif.current = false;
    pairs.current.forEach((pair) => pair.pc.close());
    pairs.current.clear();
    localRef.current?.getTracks().forEach((t) => t.stop());
    ecranRef.current?.getTracks().forEach((t) => t.stop());
    localRef.current = null;
    ecranRef.current = null;
    setFluxLocal(null);
    setFluxDistants({});
    setParticipants({});
    setPartage(false);
  }, []);

  const traiterSignal = useCallback(
    async (s: Signal) => {
      const p = (s.payload ?? {}) as Record<string, unknown>;
      const de = s.from_id;
      const infos: Partial<Participant> = {};
      if (typeof p.nom === "string" && p.nom) infos.nom = p.nom.slice(0, 60);
      if (typeof p.admin === "boolean") infos.admin = p.admin;
      if (typeof p.micro === "boolean") infos.micro = p.micro;
      if (typeof p.camera === "boolean") infos.camera = p.camera;
      if (typeof p.main === "boolean") infos.main = p.main;

      switch (s.type) {
        case "join":
          majParticipant(de, infos);
          // Déjà présents : c'est nous qui offrons au nouvel arrivant.
          creerPair(de);
          break;
        case "presence":
          majParticipant(de, infos);
          break;
        case "hand":
          majParticipant(de, { ...infos, main: !!p.leve });
          break;
        case "chat":
          if (typeof p.texte === "string") {
            majParticipant(de, infos);
            setMessages((prev) => [
              ...prev.slice(-99),
              {
                id: s.id,
                nom: typeof p.nom === "string" ? p.nom : "Membre",
                texte: p.texte as string,
                moi: false,
              },
            ]);
          }
          break;
        case "offer": {
          majParticipant(de, infos);
          const pair = creerPair(de);
          const pc = pair.pc;
          const collision =
            pair.makingOffer || pc.signalingState !== "stable";
          pair.ignoreOffer = !pair.polite && collision;
          if (pair.ignoreOffer) break;
          try {
            await pc.setRemoteDescription(
              p.sdp as unknown as RTCSessionDescriptionInit,
            );
            await pc.setLocalDescription();
            if (pc.localDescription) {
              await envoyer(de, "answer", {
                sdp: pc.localDescription as unknown as Record<string, unknown>,
                nom: nomRef.current, admin,
                micro: etatRef.current.micro, camera: etatRef.current.camera,
              });
            }
          } catch { /* offre périmée ignorée */ }
          break;
        }
        case "answer": {
          majParticipant(de, infos);
          const pair = pairs.current.get(de);
          if (pair && pair.pc.signalingState === "have-local-offer") {
            try {
              await pair.pc.setRemoteDescription(
                p.sdp as unknown as RTCSessionDescriptionInit,
              );
            } catch { /* ignore */ }
          }
          break;
        }
        case "ice": {
          const pair = pairs.current.get(de);
          if (pair && p.candidate) {
            try {
              await pair.pc.addIceCandidate(
                p.candidate as unknown as RTCIceCandidateInit,
              );
            } catch {
              if (!pair.ignoreOffer) { /* candidat arrivé trop tôt */ }
            }
          }
          break;
        }
        case "leave":
          fermerPair(de);
          setParticipants((prev) => {
            const copie = { ...prev };
            delete copie[de];
            return copie;
          });
          break;
        case "mute":
          etatRef.current.micro = false;
          setMicro(false);
          localRef.current?.getAudioTracks().forEach((t) => { t.enabled = false; });
          setAvis("L'administration a coupé votre micro.");
          presence();
          break;
        case "remove":
          nettoyer();
          setPhase("retire");
          setAvis("L'administration vous a retiré de ce direct.");
          break;
        case "end":
          nettoyer();
          setPhase("termine");
          setAvis("Le direct est terminé. Merci pour votre participation !");
          onTermine?.();
          break;
      }
    },
    [admin, creerPair, envoyer, fermerPair, majParticipant, nettoyer, onTermine, presence],
  );

  const rejoindre = useCallback(async () => {
    setPhase("connexion");
    setAvis("");
    nomRef.current = nom.trim() || (admin ? "Administration HICFND" : "Membre");
    let flux: MediaStream | null = null;
    try {
      flux = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch {
      try {
        flux = await navigator.mediaDevices.getUserMedia({ audio: true });
        setAvis("Caméra indisponible : vous rejoignez avec le micro seul.");
      } catch {
        setAvis(
          "Micro et caméra refusés ou absents : vous pouvez écouter et écrire dans la discussion.",
        );
      }
    }
    localRef.current = flux;
    setFluxLocal(flux);
    etatRef.current = {
      micro: !!flux?.getAudioTracks().length,
      camera: !!flux?.getVideoTracks().length,
      main: false,
    };
    setMicro(etatRef.current.micro);
    setCamera(etatRef.current.camera);
    setMain(false);
    curseur.current = new Date(Date.now() - 1000).toISOString();
    vus.current.clear();
    actif.current = true;
    const ok = await envoyer("*", "join", {
      nom: nomRef.current, admin,
      micro: etatRef.current.micro, camera: etatRef.current.camera,
    });
    if (!ok) {
      nettoyer();
      setPhase("pret");
      setAvis("Impossible de rejoindre : le direct n'est peut-être plus en cours.");
      return;
    }
    setPhase("en_direct");
  }, [admin, envoyer, nettoyer, nom]);

  // Polling signalisation 1,5 s + présence toutes les 10 s.
  useEffect(() => {
    if (phase !== "en_direct") return;
    let annule = false;
    let minuteur: ReturnType<typeof setTimeout>;
    const boucle = async () => {
      try {
        const r = await fetch(
          `/api/live/signal?sessionId=${encodeURIComponent(sessionId)}` +
            `&to=${encodeURIComponent(monId.current)}` +
            `&depuis=${encodeURIComponent(curseur.current)}`,
          { cache: "no-store" },
        );
        const d = await r.json().catch(() => null);
        if (!annule && d) {
          if (d.statut && d.statut !== "en_direct") {
            nettoyer();
            setPhase("termine");
            setAvis("Le direct est terminé. Merci pour votre participation !");
            onTermine?.();
            return;
          }
          const signaux = (d.signaux ?? []) as Signal[];
          for (const s of signaux) {
            if (vus.current.has(s.id)) continue;
            vus.current.add(s.id);
            if (s.created_at > curseur.current) curseur.current = s.created_at;
            await traiterSignal(s);
            if (!actif.current) return;
          }
          if (vus.current.size > 2000) vus.current.clear();
        }
      } catch {
        /* réseau instable : on réessaie au prochain tour */
      }
      if (!annule && actif.current) minuteur = setTimeout(boucle, 1500);
    };
    minuteur = setTimeout(boucle, 300);
    const presenceTimer = setInterval(() => {
      presence();
      // Participants silencieux depuis 40 s : on libère la connexion.
      setParticipants((prev) => {
        const limite = Date.now() - 40_000;
        const copie = { ...prev };
        let change = false;
        for (const [id, p] of Object.entries(prev)) {
          if (p.vu < limite) {
            fermerPair(id);
            delete copie[id];
            change = true;
          }
        }
        return change ? copie : prev;
      });
    }, 10_000);
    return () => {
      annule = true;
      clearTimeout(minuteur);
      clearInterval(presenceTimer);
    };
  }, [phase, sessionId, traiterSignal, presence, fermerPair, nettoyer, onTermine]);

  // Départ propre si le composant disparaît pendant le direct.
  useEffect(() => {
    return () => {
      if (actif.current) {
        void envoyer("*", "leave", { nom: nomRef.current });
        nettoyer();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function quitter() {
    await envoyer("*", "leave", { nom: nomRef.current });
    nettoyer();
    setPhase("pret");
    onQuitter?.();
  }

  async function terminerPourTous() {
    if (!window.confirm("Terminer le direct pour tous les participants ?")) return;
    try {
      await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "terminer", id: sessionId }),
      });
    } catch { /* le statut serveur fera foi au prochain polling */ }
    nettoyer();
    setPhase("termine");
    setAvis("Vous avez terminé le direct pour tous.");
    onTermine?.();
  }

  function basculerMicro() {
    const nouvel = !etatRef.current.micro;
    etatRef.current.micro = nouvel;
    setMicro(nouvel);
    localRef.current?.getAudioTracks().forEach((t) => { t.enabled = nouvel; });
    presence();
  }
  function basculerCamera() {
    const nouvel = !etatRef.current.camera;
    etatRef.current.camera = nouvel;
    setCamera(nouvel);
    if (!partage) {
      localRef.current?.getVideoTracks().forEach((t) => { t.enabled = nouvel; });
    }
    presence();
  }
  function basculerMain() {
    const nouvel = !etatRef.current.main;
    etatRef.current.main = nouvel;
    setMain(nouvel);
    void envoyer("*", "hand", { leve: nouvel, nom: nomRef.current, admin });
  }

  const basculerPartageRef = useRef<() => Promise<void>>(async () => undefined);
  async function basculerPartage() {
    if (partage) {
      ecranRef.current?.getTracks().forEach((t) => t.stop());
      ecranRef.current = null;
      const cam = localRef.current?.getVideoTracks()[0] ?? null;
      for (const pair of pairs.current.values()) {
        const sender = pair.pc.getSenders().find((s) => s.track?.kind === "video");
        if (sender) await sender.replaceTrack(cam).catch(() => undefined);
      }
      setPartage(false);
      return;
    }
    try {
      const ecran = await navigator.mediaDevices.getDisplayMedia({
        video: true, audio: false,
      });
      ecranRef.current = ecran;
      const piste = ecran.getVideoTracks()[0];
      for (const pair of pairs.current.values()) {
        const sender = pair.pc.getSenders().find((s) => s.track?.kind === "video");
        if (sender) await sender.replaceTrack(piste);
        else pair.pc.addTrack(piste, ecran);
      }
      piste.onended = () => { void basculerPartageRef.current(); };
      setPartage(true);
      setAvis("Vous partagez votre écran.");
    } catch {
      setAvis("Partage d'écran annulé ou non autorisé sur cet appareil.");
    }
  }

  basculerPartageRef.current = basculerPartage;

  function envoyerChat(e: React.FormEvent) {
    e.preventDefault();
    const texte = texteChat.trim().slice(0, 500);
    if (!texte) return;
    setTexteChat("");
    setMessages((prev) => [
      ...prev.slice(-99),
      { id: `moi-${Date.now()}`, nom: nomRef.current, texte, moi: true },
    ]);
    void envoyer("*", "chat", { texte, nom: nomRef.current, admin });
  }

  const liste = Object.entries(participants);

  if (phase === "pret" || phase === "connexion") {
    return (
      <div>
        <p className="note" style={{ marginTop: 0 }}>
          <b>{titre}</b> est en direct. Rejoignez avec votre caméra et votre
          micro, directement dans la page — aucun lien externe.
        </p>
        {description && (
          <p className="note" style={{ whiteSpace: "pre-wrap" }}>{description}</p>
        )}
        {avis && <p className="note" role="status">{avis}</p>}
        <label style={{ display: "block", fontWeight: 700, margin: "12px 0 6px" }}>
          Votre nom affiché
        </label>
        <input
          value={nom}
          onChange={(e) => setNom(e.target.value.slice(0, 60))}
          placeholder="Ex. Aya K."
          autoComplete="name"
        />
        <p style={{ marginTop: 16 }}>
          <button
            type="button"
            style={{ ...btnActif, padding: "13px 22px", fontSize: 16 }}
            disabled={phase === "connexion"}
            onClick={() => void rejoindre()}
          >
            {phase === "connexion" ? "Connexion au direct…" : "Rejoindre le live maintenant"}
          </button>
        </p>
      </div>
    );
  }

  if (phase === "retire" || phase === "termine") {
    return (
      <div>
        <p className="note" role="status" style={{ marginTop: 0 }}>
          {avis || "Le direct est terminé."}
        </p>
        {onQuitter && (
          <button type="button" style={btn} onClick={onQuitter}>
            Revenir aux séances
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "flex", gap: 10, alignItems: "center",
          flexWrap: "wrap", marginBottom: 14,
        }}
      >
        <span
          style={{
            background: "#8c1d18", color: "#fff", borderRadius: 999,
            padding: "4px 12px", fontWeight: 800, fontSize: 13,
          }}
        >
          EN DIRECT
        </span>
        <b>{titre}</b>
        <span className="note">{liste.length + 1} participant{liste.length ? "s" : ""}</span>
      </div>
      {avis && <p className="note" role="status">{avis}</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
        }}
      >
        <TuileVideo
          stream={partage && ecranRef.current ? ecranRef.current : fluxLocal}
          nom={nomRef.current}
          moi
          micro={micro}
          camera={camera || partage}
          main={main}
        />
        {liste.map(([id, p]) => (
          <TuileVideo
            key={id}
            stream={fluxDistants[id] ?? null}
            nom={p.nom + (p.admin ? " · administration" : "")}
            micro={p.micro}
            camera={p.camera}
            main={p.main}
          />
        ))}
      </div>
      {liste.length === 0 && (
        <p className="note">
          Vous êtes le premier dans la salle : les autres participants
          apparaîtront ici dès leur arrivée.
        </p>
      )}

      <div
        style={{
          display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0",
        }}
      >
        <button type="button" style={micro ? btn : btnActif} onClick={basculerMicro}>
          {micro ? "Couper le micro" : "Activer le micro"}
        </button>
        <button type="button" style={camera ? btn : btnActif} onClick={basculerCamera}>
          {camera ? "Couper la caméra" : "Activer la caméra"}
        </button>
        <button type="button" style={partage ? btnActif : btn} onClick={() => void basculerPartage()}>
          {partage ? "Arrêter le partage d'écran" : "Partager mon écran"}
        </button>
        <button type="button" style={main ? btnActif : btn} onClick={basculerMain}>
          {main ? "Baisser la main" : "Lever la main"}
        </button>
        <button type="button" style={btnDanger} onClick={() => void quitter()}>
          Quitter le live
        </button>
        {admin && (
          <button type="button" style={btnDanger} onClick={() => void terminerPourTous()}>
            Terminer pour tous
          </button>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 18,
        }}
      >
        <div>
          <h3 style={{ margin: "4px 0 10px" }}>Participants</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
            <li>
              {nomRef.current} (vous){admin ? " · administration" : ""}
              {!micro ? " · micro coupé" : ""}{main ? " · main levée" : ""}
            </li>
            {liste.map(([id, p]) => (
              <li
                key={id}
                style={{
                  display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap",
                }}
              >
                <span>
                  {p.nom}{p.admin ? " · administration" : ""}
                  {!p.micro ? " · micro coupé" : ""}
                  {p.main ? " · main levée" : ""}
                </span>
                {admin && (
                  <>
                    <button
                      type="button"
                      style={{ ...btn, padding: "5px 11px", fontSize: 13 }}
                      onClick={() => void envoyer(id, "mute", {})}
                    >
                      Couper le micro
                    </button>
                    <button
                      type="button"
                      style={{ ...btnDanger, padding: "5px 11px", fontSize: 13 }}
                      onClick={() => {
                        if (window.confirm(`Retirer ${p.nom} du direct ?`)) {
                          void envoyer(id, "remove", {});
                          fermerPair(id);
                          setParticipants((prev) => {
                            const copie = { ...prev };
                            delete copie[id];
                            return copie;
                          });
                        }
                      }}
                    >
                      Retirer
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 style={{ margin: "4px 0 10px" }}>Discussion du direct</h3>
          <div
            aria-live="polite"
            style={{
              border: "1px solid var(--line2, #d8d2c4)", borderRadius: 14,
              padding: 12, height: 180, overflowY: "auto", display: "grid",
              gap: 8, alignContent: "start", background: "#fffdf8",
            }}
          >
            {messages.length === 0 && (
              <p className="note" style={{ margin: 0 }}>
                Aucun message pour le moment.
              </p>
            )}
            {messages.map((m) => (
              <p key={m.id} style={{ margin: 0, lineHeight: 1.5 }}>
                <b>{m.moi ? "Vous" : m.nom} :</b> {m.texte}
              </p>
            ))}
          </div>
          <form
            onSubmit={envoyerChat}
            style={{ display: "flex", gap: 8, marginTop: 10 }}
          >
            <label className="sr-only" htmlFor="live-chat-texte">
              Message dans le direct
            </label>
            <input
              id="live-chat-texte"
              value={texteChat}
              onChange={(e) => setTexteChat(e.target.value.slice(0, 500))}
              placeholder="Écrire dans le direct…"
              style={{ flex: 1 }}
            />
            <button type="submit" style={btnActif}>Envoyer</button>
          </form>
        </div>
      </div>
    </div>
  );
}
