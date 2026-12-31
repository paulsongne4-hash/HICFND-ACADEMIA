// Liaison Android (TWA) : prouve que l'application com.hicfnd.academia
// signée avec la clé de test du propriétaire peut ouvrir ce site en
// plein écran. À régénérer avec la clé release avant le Play Store.
export function GET() {
  return Response.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.hicfnd.academia",
        sha256_cert_fingerprints: [
          "69:DE:D1:68:0C:3F:91:9C:4B:D3:C0:01:CD:51:8F:96:E9:50:C3:26:ED:29:2C:27:1E:8E:85:0D:41:69:A0:EA",
        ],
      },
    },
  ]);
}
