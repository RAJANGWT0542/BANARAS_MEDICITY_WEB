/**
 * Calculates employee profile completion percentage and section breakdown.
 * @param {object} employeeData - The raw response data from getEmployeeDeatilsByEmployeeId or employee object
 * @returns {{ percentage: number, completedCount: number, totalCount: number, sections: Array }}
 */
export function calculateProfileCompletion(employeeData) {
  if (!employeeData) {
    return {
      percentage: 0,
      completedCount: 0,
      totalCount: 7,
      sections: [],
    };
  }

  // If the object already has a direct percentage property from backend
  if (typeof employeeData?.ProfileCompletion === 'number') {
    return {
      percentage: Math.min(100, Math.max(0, Math.round(employeeData.ProfileCompletion))),
      completedCount: Math.round((employeeData.ProfileCompletion / 100) * 7),
      totalCount: 7,
      sections: [],
    };
  }

  const emp = employeeData?.employee || employeeData || {};
  const addresses = employeeData?.addresses || [];
  const bankDetails = employeeData?.bankDetails || [];
  const documents = employeeData?.documents || [];
  const education = employeeData?.education || [];
  const experiences = employeeData?.experiences || [];
  const familyMembers = employeeData?.familyMembers || [];
  const emergencyContacts = employeeData?.emergencyContacts || [];

  const sections = [
    {
      name: 'Personal Information',
      completed: Boolean(
        emp.EmployeeName &&
        emp.Email &&
        emp.MobileNo &&
        (emp.DepartmentId || emp.DepartmentName)
      ),
    },
    {
      name: 'Address Details',
      completed: Array.isArray(addresses) && addresses.length > 0,
    },
    {
      name: 'Bank Details',
      completed: Array.isArray(bankDetails) && bankDetails.length > 0,
    },
    {
      name: 'Documents',
      completed: Array.isArray(documents) && documents.length > 0,
    },
    {
      name: 'Education',
      completed: Array.isArray(education) && education.length > 0,
    },
    {
      name: 'Work Experience',
      completed: Array.isArray(experiences) && experiences.length > 0,
    },
    {
      name: 'Family & Emergency Contacts',
      completed:
        (Array.isArray(familyMembers) && familyMembers.length > 0) ||
        (Array.isArray(emergencyContacts) && emergencyContacts.length > 0),
    },
  ];

  const totalCount = sections.length;
  const completedCount = sections.filter((s) => s.completed).length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  return {
    percentage,
    completedCount,
    totalCount,
    sections,
  };
}




/**
 * Normalize a raw role value into one of:
 *   'Super Admin' | 'Admin' | 'Other'
 *
 * Handles:
 *  - casing / spacing: "SUPER_ADMIN", "super-admin", " Super  Admin "
 *  - prefixes/suffixes: "ROLE_SUPER_ADMIN", "superadmin", "admin_user"
 *  - numeric role IDs: 1 => Super Admin, 2 => Admin (configurable below)
 *  - nested objects: { name: 'Super Admin' }, { roleName: 'Admin' }
 *  - null / undefined / empty
 */
export function normalizeRole(value) {
  // 1) Unwrap objects: { name }, { roleName }, { role }, { label }
  let raw = value;
  if (raw && typeof raw === 'object') {
    raw =
      raw.name ??
      raw.roleName ??
      raw.RoleName ??
      raw.role ??
      raw.Role ??
      raw.label ??
      '';
  }

  // 2) Numeric IDs (tweak the map to match your backend)
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const idMap = {
      1: 'Super Admin',
      2: 'Admin',
    };
    return idMap[raw] ?? 'Other';
  }

  // 3) String cleanup: uppercase, collapse separators to single space
  const s = String(raw ?? '')
    .trim()
    .replace(/[\s_\-./\\]+/g, ' ') // "super_admin" -> "super admin"
    .toUpperCase();

  if (!s) return 'Other';

  // 4) Super Admin first (checked before Admin, since "SUPER ADMIN" contains "ADMIN")
  if (/(^|\b)SUPER ?ADMIN(\b|$)/.test(s) || /\bSUPERADMIN\b/.test(s)) {
    return 'Super Admin';
  }

  // 5) Plain Admin
  if (/(^|\b)ADMIN(\b|$)/.test(s) || /\bADMINISTRATOR\b/.test(s) || /\bADMINUSER\b/.test(s)) {
    return 'Admin';
  }

  return 'Other';
}