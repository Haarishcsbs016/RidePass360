import React, { useState, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import AdminOverview from './AdminOverview';
import AdminPassManagement from './AdminPassManagement';
import AdminUserManagement from './AdminUserManagement';
import AdminAnalytics from './AdminAnalytics';

const AdminDashboard = () => {
    const [activeSection, setActiveSection] = useState('overview');

    // Handle hash changes
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '') || 'overview';
            setActiveSection(hash);
        };

        window.addEventListener('hashchange', handleHashChange);
        handleHashChange(); // Set initial section

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const renderSection = () => {
        switch(activeSection) {
            case 'overview':
                return <AdminOverview />;
            case 'passes':
                return <AdminPassManagement />;
            case 'users':
                return <AdminUserManagement />;
            case 'analytics':
                return <AdminAnalytics />;
            default:
                return <AdminOverview />;
        }
    };

    return (
        <AdminLayout currentSection={activeSection}>
                {renderSection()}
            </AdminLayout>
        );
};

export default AdminDashboard;
