import React from 'react';
import LoginForm from '@/components/auth/LoginForm';

// Page de test temporaire pour vérifier le composant LoginForm
// Sera accessible via /test-auth
export default function TestAuthPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-naaya-cream">
            <LoginForm />
        </div>
    );
}
