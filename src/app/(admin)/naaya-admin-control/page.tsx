import type { Metadata } from 'next';
import DashboardClient from './DashboardClient';

export const metadata: Metadata = {
    title: 'Naaya Admin Dashboard',
    description: 'Tableau de bord des opérations Naaya',
    robots: 'noindex', // Très important pour la sécurité
};

import crypto from 'crypto';

export default function AdminPage() {
    const rawPass = process.env.ADMIN_PASSWORD || "";
    let hash = "";
    if (rawPass) {
        hash = crypto.createHash('sha256').update(rawPass).digest('hex');
    }
    return <DashboardClient adminPasswordHash={hash} />;
}
