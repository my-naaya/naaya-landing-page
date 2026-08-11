const fs = require("fs");
const path = require("path");

async function getFirebaseAccessToken() {
    const configPath = path.join(require("os").homedir(), ".config", "configstore", "firebase-tools.json");
    let refreshToken;
    try {
        const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
        refreshToken = config.tokens?.refresh_token;
        if (!refreshToken) throw new Error("Refresh token introuvable");
    } catch (err) {
        throw new Error("Token Firebase CLI introuvable : " + err.message);
    }

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        throw new Error("Variables d'environnement GOOGLE_CLIENT_ID ou GOOGLE_CLIENT_SECRET manquantes. Veuillez les définir.");
    }

    const resp = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refreshToken,
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
        }),
    });
    const data = await resp.json();
    if (!data.access_token) {
        throw new Error("Impossible d'obtenir un access token : " + JSON.stringify(data));
    }
    return data.access_token;
}

module.exports = { getFirebaseAccessToken };
