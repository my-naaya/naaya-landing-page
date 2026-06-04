import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export interface DashboardStats {
  loading: boolean;
  totalRevenue: number;
  revenueByProduct: { box: number; audio: number };
  volumeByProduct: { box: number; audio: number };
  averageCart: number;
  audioConversionRate: number;
  salesDistribution: { theme: string; box: number; audio: number }[];
}

/**
 * Hook client pour récupérer les statistiques calculées par le serveur.
 * Fait un appel HTTP POST vers /api/admin/stats avec le jeton d'autorisation.
 */
export const useDashboardStats = (triggerReload: number = 0): DashboardStats => {
  const [stats, setStats] = useState<DashboardStats>({
      loading: true,
      totalRevenue: 0,
      revenueByProduct: { box: 0, audio: 0 },
      volumeByProduct: { box: 0, audio: 0 },
      averageCart: 0,
      audioConversionRate: 0,
      salesDistribution: []
  });

  useEffect(() => {
    let isMounted = true;

    const fetchStats = async () => {
        if (!auth.currentUser) {
            // L'utilisateur n'est pas encore connecté, le hook attendra l'événement d'auth
            return;
        }

        try {
            if (isMounted) setStats(s => ({ ...s, loading: true }));
            
            // Récupère l'ID Token valide de la session Firebase actuelle
            const idToken = await auth.currentUser.getIdToken();
            
            const response = await fetch('/api/admin/stats', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken}`
                }
            });

            if (!response.ok) {
                throw new Error(`Code HTTP ${response.status} lors de l'appel stats`);
            }

            const data = await response.json();
            
            if (isMounted) {
                setStats({
                    loading: false,
                    totalRevenue: data.totalRevenue || 0,
                    revenueByProduct: data.revenueByProduct || { box: 0, audio: 0 },
                    volumeByProduct: data.volumeByProduct || { box: 0, audio: 0 },
                    averageCart: data.averageCart || 0,
                    audioConversionRate: data.audioConversionRate || 0,
                    salesDistribution: data.salesDistribution || []
                });
            }
        } catch (error) {
            console.error("[useDashboardStats] Échec de la récupération des stats :", error);
            if (isMounted) {
                setStats(s => ({ ...s, loading: false }));
            }
        }
    };

    // S'abonne aux changements d'authentification pour s'assurer qu'on dispose du token
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
            fetchStats();
        } else {
            if (isMounted) setStats(s => ({ ...s, loading: false }));
        }
    });

    // Si déjà connecté, on fetch directement
    if (auth.currentUser) {
        fetchStats();
    }

    return () => {
        isMounted = false;
        unsubscribe();
    };
  }, [triggerReload]);

  return stats;
};
