// src/config/routesConfig.js
// Static navigation config based on API response
// Columns: id | name | path | icon | createdAt | updatedAt | isActive | isDeleted | isVisible | sortOrder | parentId

export const routesConfig = [
  {
    id: 1,
    name: 'Home',
    path: '/gws',
    icon: 'home',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 1,
    parentId: null,
  },
  {
    id: 2,
    name: 'Dashboard',
    path: '/gws/dashboard',
    icon: 'dashboard',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 2,
    parentId: null,
  },
  {
    id: 3,
    name: 'Master',
    path: '/gws/admin/master',
    icon: 'engineering',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 3,
    parentId: null,
  },
  {
    id: 4,
    name: 'User',
    path: '/gws/admin/userMaster',
    icon: 'manage_accounts',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 4,
    parentId: 3,
  },
  {
    id: 5,
    name: 'Client',
    path: '/gws/admin/account',
    icon: 'diversity_3',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 5,
    parentId: 3,
  },
  {
    id: 6,
    name: 'Module',
    path: '/gws/admin/module',
    icon: 'category',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 6,
    parentId: 3,
  },
  {
    id: 7,
    name: 'Deal',
    path: '/gws/admin/deal',
    icon: 'handshake',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 7,
    parentId: 3,
  },
  {
    id: 8,
    name: 'Document',
    path: '/gws/admin/document',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 8,
    parentId: 3,
  },
  {
    id: 9,
    name: 'Cases',
    path: '/gws/cases',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 9,
    parentId: null,
  },
  {
    id: 10,
    name: 'Projects',
    path: '/gws/project',
    icon: 'pages',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 10,
    parentId: null,
  },
  {
    id: 11,
    name: 'Setting',
    path: '/gws/setting',
    icon: 'settings',
    isActive: true,
    isDeleted: false,
    isVisible: false, // isVisible = 0 in API
    sortOrder: 11,
    parentId: null,
  },
  {
    id: 12,
    name: 'Fill Time Sheet',
    path: '/gws/fillTimeSheet',
    icon: 'access_time',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 12,
    parentId: null,
  },
  {
    id: 13,
    name: 'Client Communication',
    path: '/gws/clientCommunication',
    icon: 'social_distance',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 13,
    parentId: null,
  },
  {
    id: 14,
    name: 'Reports',
    path: '/gws/reports',
    icon: 'summarize',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 14,
    parentId: null,
  },
  {
    id: 15,
    name: 'Team Master',
    path: '/gws/admin/teamMaster',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 15,
    parentId: 3,
  },
  {
    id: 16,
    name: 'Meeting',
    path: '/gws/meeting',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 16,
    parentId: null,
  },
  {
    id: 17,
    name: 'Origination Expension',
    path: '/gws/originationExpension',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 17,
    parentId: null,
  },
  {
    id: 18,
    name: 'Designation Master',
    path: '/gws/hrs/designationMaster',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 18,
    parentId: 3,
  },
  {
    id: 19,
    name: 'Branch Master',
    path: '/gws/hrs/branchMaster',
    icon: 'star',
    isActive: true,
    isDeleted: false,
    isVisible: true,
    sortOrder: 19,
    parentId: 3,
  },
];

// ==========================================
// HELPER: Build Nested Route Tree
// ==========================================
export const buildNestedRoutes = (routes = routesConfig) => {
  // Only show active + visible routes
  const visibleRoutes = routes.filter(
    (r) => r.isActive && !r.isDeleted && r.isVisible
  );

  const routeMap = {};
  const tree = [];

  visibleRoutes.forEach((route) => {
    routeMap[route.id] = { ...route, children: [] };
  });

  visibleRoutes.forEach((route) => {
    if (route.parentId === null) {
      tree.push(routeMap[route.id]);
    } else if (routeMap[route.parentId]) {
      routeMap[route.parentId].children.push(routeMap[route.id]);
    }
  });

  // Sort by sortOrder
  const sortRecursive = (items) => {
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    items.forEach((item) => {
      if (item.children?.length) sortRecursive(item.children);
    });
  };

  sortRecursive(tree);
  return tree;
};

// ==========================================
// HELPER: Flatten Routes (for React Router)
// ==========================================
export const flattenRoutes = (routes = routesConfig) => {
  return routes
    .filter((r) => r.isActive && !r.isDeleted)
    .map(({ path, name, id }) => ({ path, name, id }));
};