export const metadata = { title: "Hors ligne — HICFND ACADEMIA" };

export default function HorsLigne() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 24,
        textAlign: "center",
        background: "#071633",
        color: "#fbf6ea",
        fontFamily: "-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/192" alt="HICFND ACADEMIA" width={96} height={96} style={{ borderRadius: 24 }} />
      <h1 style={{ margin: 0, fontSize: 26 }}>Vous êtes hors ligne</h1>
      <p style={{ margin: 0, maxWidth: 360, lineHeight: 1.6, color: "#e7dcbf" }}>
        HICFND ACADEMIA a besoin d&apos;une connexion pour vos formations, le chat
        universel et les séances live. Reconnectez-vous, puis réessayez.
      </p>
      <a
        href="/"
        style={{
          background: "linear-gradient(135deg,#f0d98c,#d9b64a 55%,#b8912a)",
          color: "#071633",
          fontWeight: 800,
          padding: "14px 28px",
          borderRadius: 9,
          textDecoration: "none",
        }}
      >
        Réessayer
      </a>
    </main>
  );
}
