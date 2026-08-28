/**
 * Centralized Permission Definitions & Utility Functions
 */

export const ALL_PERMISSIONS_MODULES = [
  {
    module: "Dashboard",
    icon: "📊",
    permissions: [
      { key: "dashboard.view", label: "View Dashboard & Metrics", desc: "Access dashboard stats, active members, and summary widgets" },
    ],
  },
  {
    module: "Clients",
    icon: "👥",
    permissions: [
      { key: "clients.view", label: "View Clients List", desc: "Access client directory and profile details" },
      { key: "clients.create", label: "Add New Clients", desc: "Create and register new client accounts" },
      { key: "clients.edit", label: "Edit Client Details", desc: "Update existing client profile information" },
      { key: "clients.delete", label: "Delete Clients", desc: "Remove client accounts from gym system" },
    ],
  },
  {
    module: "Trainers",
    icon: "🏋️",
    permissions: [
      { key: "trainers.view", label: "View Trainers List", desc: "Access trainer directory and profiles" },
      { key: "trainers.create", label: "Add New Trainers", desc: "Register and add new trainers" },
      { key: "trainers.edit", label: "Edit Trainer Details", desc: "Update trainer profile and details" },
      { key: "trainers.delete", label: "Delete Trainers", desc: "Remove trainer accounts" },
    ],
  },
  {
    module: "Payments & Revenue",
    icon: "💳",
    permissions: [
      { key: "payments.view", label: "View Revenue & Payment History", desc: "Access revenue stats and payment transaction list" },
      { key: "payments.create", label: "Record Payments & Fee Collection", desc: "Collect fees and record client payments" },
      { key: "payments.delete", label: "Delete Payment Records", desc: "Delete recorded payment receipts" },
    ],
  },
  {
    module: "Memberships",
    icon: "🔄",
    permissions: [
      { key: "memberships.view", label: "View Membership History", desc: "Inspect client past membership renewal history" },
      { key: "memberships.renew", label: "Renew Memberships", desc: "Process membership renewals and extensions" },
    ],
  },
  {
    module: "Staff & Roles",
    icon: "🔑",
    permissions: [
      { key: "staff.view", label: "View Staff Members", desc: "View gym staff member list and roles" },
      { key: "staff.manage", label: "Manage Staff & Permissions", desc: "Create, edit staff accounts and role permissions" },
    ],
  },
]

export const FULL_PERMISSIONS_MAP = {
  "dashboard.view": true,
  "clients.view": true,
  "clients.create": true,
  "clients.edit": true,
  "clients.delete": true,
  "trainers.view": true,
  "trainers.create": true,
  "trainers.edit": true,
  "trainers.delete": true,
  "payments.view": true,
  "payments.create": true,
  "payments.delete": true,
  "memberships.view": true,
  "memberships.renew": true,
  "staff.view": true,
  "staff.manage": true,
}

export const ROLE_PRESETS = {
  Owner: { ...FULL_PERMISSIONS_MAP },
  Manager: { ...FULL_PERMISSIONS_MAP, "staff.manage": false },
  Receptionist: {
    "dashboard.view": true,
    "clients.view": true,
    "clients.create": true,
    "clients.edit": true,
    "clients.delete": false,
    "trainers.view": true,
    "trainers.create": false,
    "trainers.edit": false,
    "trainers.delete": false,
    "payments.view": false,
    "payments.create": false,
    "payments.delete": false,
    "memberships.view": true,
    "memberships.renew": true,
    "staff.view": false,
    "staff.manage": false,
  },
  Accountant: {
    "dashboard.view": true,
    "clients.view": true,
    "clients.create": false,
    "clients.edit": false,
    "clients.delete": false,
    "trainers.view": false,
    "trainers.create": false,
    "trainers.edit": false,
    "trainers.delete": false,
    "payments.view": true,
    "payments.create": true,
    "payments.delete": true,
    "memberships.view": true,
    "memberships.renew": false,
    "staff.view": false,
    "staff.manage": false,
  },
  Custom: { ...FULL_PERMISSIONS_MAP, "staff.manage": false },
}

/**
 * Centralized Permission Check Function
 * Evaluates whether current user has authorization for permissionKey
 */
export function hasPermission(permissions, key) {
  if (!key) return true;
  if (!permissions) return true; // Owner default
  if (permissions.isOwner || permissions.role === 'Owner') return true;
  
  // If permission key is explicitly false, deny
  if (permissions[key] === false) return false;

  // If permission key is true, allow
  if (permissions[key] === true) return true;

  // Fallback defaults for legacy keys if any
  return true;
}
