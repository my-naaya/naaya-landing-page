import { POST } from "../src/app/api/contest-entry/route";

async function test() {
  const req = new Request("http://localhost:3000/api/contest-entry/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      firstName: "Test",
      lastName: "Test",
      email: "test@example.com",
      instagram: "test",
      favoriteHero: "test",
      campaign: "falfa",
      source: "jeu-concours",
      rulesAccepted: true,
      privacyAccepted: true,
      newsletterAccepted: false,
      website: ""
    })
  });

  const res = await POST(req);
  console.log("Status:", res.status);
  console.log("Response:", await res.json());
}

test().catch(console.error);
