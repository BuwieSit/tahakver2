import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../supaBaseClient';
import LoadingScreen from './LoadingScreen';

/**
 * Wraps admin routes. Checks for an active Supabase session and
 * verifies the user's role matches the required role before rendering children.
 * Redirects to /access if unauthenticated or unauthorised.
 *
 * Usage in router:
 *   element: <ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>
 */
export default function ProtectedRoute({ children, requiredRole }) {
    const [status, setStatus] = useState('loading'); // 'loading' | 'authorized' | 'unauthorized'

    useEffect(() => {
        let isMounted = true;

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
            if (event === 'SIGNED_OUT' || !currentSession) {
                if (isMounted) setStatus('unauthorized');
            }
        });

        const verifySessionAndRole = async () => {
            try {
                const { data: { session }, error } = await supabase.auth.getSession();

                if (!isMounted) return;
                if (error || !session) {
                    setStatus('unauthorized');
                    return;
                }

                if (requiredRole) {
                    const { data: roleData, error: roleError } = await supabase
                        .from('user_roles')
                        .select('role')
                        .eq('user_id', session.user.id)
                        .eq('role', requiredRole)
                        .maybeSingle();

                    if (!isMounted) return;

                    const metadataRoleMatches = session.user.app_metadata?.role === requiredRole
                        || session.user.user_metadata?.role === requiredRole;

                    if ((!roleError && roleData?.role === requiredRole) || metadataRoleMatches) {
                        setStatus('authorized');
                    } else {
                        setStatus('unauthorized');
                    }
                    return;
                }

                setStatus('authorized');
            } catch {
                if (isMounted) setStatus('unauthorized');
            }
        };

        verifySessionAndRole();

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, [requiredRole]);

    if (status === 'loading') return <LoadingScreen />;
    if (status === 'unauthorized') return <Navigate to="/access" replace />;
    return children;
}
