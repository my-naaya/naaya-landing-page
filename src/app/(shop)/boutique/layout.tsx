import React from "react";

// =============================================
// Layout pour le segment /boutique/
// Les métadonnées fines (title, canonical, OG) sont déléguées à chaque page
// afin de permettre un référencement sur mesure des filtres statiques d'âge.
// =============================================

export default function BoutiqueLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <>{children}</>;
}
