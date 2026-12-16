export const groups = ["Workspace", "AI Services", "Operations", "Administration"] as const;
type Group = (typeof groups)[number];

type ModuleDefinition = {
  group: Group;
  label: string;
  href: "/dashboard" | `/dashboard/${string}`;
  keywords: string;
  description: string;
};

export const modules = {
  overview: {
    group: "Workspace",
    label: "Overview",
    href: "/dashboard",
    keywords: "home summary dashboard",
    description: "User activity, wardrobe insights and AI service performance.",
  },
  users: {
    group: "Workspace",
    label: "Users",
    href: "/dashboard/users",
    keywords: "people accounts members",
    description: "Review user accounts and activity.",
  },
  wardrobes: {
    group: "Workspace",
    label: "Wardrobes",
    href: "/dashboard/wardrobes",
    keywords: "closet items garments collections",
    description: "Explore clothing items and collections.",
  },
  recognition: {
    group: "AI Services",
    label: "Clothing Recognition",
    href: "/dashboard/ai/clothing-recognition",
    keywords: "vision classify images detection",
    description: "Review how AI identifies garments.",
  },
  recommendations: {
    group: "AI Services",
    label: "Outfit Recommendations",
    href: "/dashboard/ai/recommendations",
    keywords: "looks styling suggestions outfits",
    description: "Review AI-generated outfit suggestions.",
  },
  color: {
    group: "AI Services",
    label: "Color and Style",
    href: "/dashboard/ai/color-style",
    keywords: "colour palettes matching",
    description: "Explore color palettes and style matches.",
  },
  weather: {
    group: "Operations",
    label: "Weather",
    href: "/dashboard/weather",
    keywords: "forecast climate temperature",
    description: "Check the weather inputs used to suggest outfits.",
  },
  analytics: {
    group: "Operations",
    label: "Analytics and Reports",
    href: "/dashboard/analytics",
    keywords: "trends usage statistics metrics",
    description: "Explore usage trends and reports.",
  },
  feedback: {
    group: "Operations",
    label: "Feedback and Complaints",
    href: "/dashboard/feedback",
    keywords: "support issues tickets",
    description: "Review feedback and follow up on complaints.",
  },
  notifications: {
    group: "Operations",
    label: "Notifications",
    href: "/dashboard/notifications",
    keywords: "alerts messages announcements",
    description: "Review announcements and delivery status.",
  },
  admins: {
    group: "Administration",
    label: "Admin Management",
    href: "/dashboard/admins",
    keywords: "staff administrators roles permissions",
    description: "Manage administrator accounts and roles.",
  },
  security: {
    group: "Administration",
    label: "Security Center",
    href: "/dashboard/security",
    keywords: "protection sessions access permissions",
    description: "Review access and security settings.",
  },
  audit: {
    group: "Administration",
    label: "Audit Logs",
    href: "/dashboard/audit-logs",
    keywords: "history events actions",
    description: "Trace administrative actions and changes.",
  },
  system: {
    group: "Administration",
    label: "System Health",
    href: "/dashboard/system",
    keywords: "monitor uptime status services",
    description: "Check service availability and reliability.",
  },
  settings: {
    group: "Administration",
    label: "Settings",
    href: "/dashboard/settings",
    keywords: "configuration preferences",
    description: "Configure dashboard preferences and defaults.",
  },
} as const satisfies Record<string, ModuleDefinition>;

export type Destination = (typeof modules)[keyof typeof modules];
export type DashboardPath = Destination["href"];
export const destinations = Object.values(modules);

export function destinationFor(path: string) {
  return destinations.find((item) => item.href === path);
}

export function searchDestinations(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return destinations.filter((item) => {
    const text = [item.label, item.group, item.keywords].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}
