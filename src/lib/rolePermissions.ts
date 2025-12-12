// Role permission helper function
// Use this to check if a user has admin-level permissions

export const isAdminRole = (role?: string): boolean => {
    if (!role) return false;

    const adminRoles = [
        'admin',
        'administration',
        'administrateur',
        'directeur',
        'finance'
    ];

    return adminRoles.includes(role);
};

// Alternative: Check if user can manage (add/edit/delete) records
export const canManageRecords = (role?: string): boolean => {
    return isAdminRole(role);
};

// Check if user can view sensitive data
export const canViewSensitiveData = (role?: string): boolean => {
    return isAdminRole(role);
};
