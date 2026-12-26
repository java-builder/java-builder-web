import { ReactNode } from "react";
import {
  LayoutGrid,
  LayoutDashboard,
  Users,
  UserCheck,
  ShieldCheck,
  Monitor,
  BarChart3,
  Flame,
  Crown,
  CreditCard,
  ReceiptText,
  Ticket,
  GraduationCap,
  BookOpen,
  Award,
  Code2,
  Briefcase,
  Lightbulb,
  HelpCircle,
  MessageSquare,
  FolderOpen,
  Tag,
  Newspaper,
  FileText,
  Bell,
  MessageCircle,
  Radio,
  Mail,
  Send,
  BarChart2,
  Bot,
  Clock,
  Settings,
  ShieldAlert,
  Database,
  Activity,
} from "lucide-react";

export interface NavItem {
  nameKey: string;
  href: string;
  colorKey: string;
  icon: ReactNode;
}

export interface NavGroup {
  titleKey: string;
  borderColor: string;
  icon: ReactNode;
  items: NavItem[];
}

export interface ColorTheme {
  iconActive: string;
  itemActiveText: string;
  itemActiveBg: string;
  itemHoverText: string;
  itemHoverBg: string;
  borderClass: string;
}

const activeItemStyle: ColorTheme = {
  iconActive: "text-primary",
  itemActiveText: "text-primary font-semibold",
  itemActiveBg:
    "relative bg-primary-soft dark:bg-primary/15 text-primary font-semibold rounded-xl before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-1 before:h-5 before:rounded-r-full before:bg-primary",
  itemHoverText: "hover:text-foreground",
  itemHoverBg: "hover:bg-slate-100/80 dark:hover:bg-muted/60 rounded-xl",
  borderClass: "border-border",
};

export const colorThemes: Record<string, ColorTheme> = new Proxy(
  {},
  {
    get: () => activeItemStyle,
  }
);

export const navGroups: NavGroup[] = [
  {
    titleKey: "admin.layout.groupOverview",
    borderColor: "border-orange-300 dark:border-orange-500/40",
    icon: <LayoutGrid className="w-4 h-4 text-primary" />,
    items: [
      {
        nameKey: "admin.layout.home",
        href: "/admin",
        colorKey: "blue",
        icon: <LayoutDashboard className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.reports",
        href: "/admin/reports",
        colorKey: "cyan",
        icon: <BarChart2 className="w-5 h-5" />,
      },
    ],
  },
  {
    titleKey: "admin.layout.groupUsers",
    borderColor: "border-blue-300 dark:border-blue-500/40",
    icon: <Users className="w-4 h-4 text-secondary" />,
    items: [
      {
        nameKey: "admin.layout.users",
        href: "/admin/users",
        colorKey: "teal",
        icon: <UserCheck className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.roles",
        href: "/admin/roles",
        colorKey: "pink",
        icon: <ShieldCheck className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.sessions",
        href: "/admin/sessions",
        colorKey: "emerald",
        icon: <Monitor className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.sessionsAnalytics",
        href: "/admin/sessions/analytics",
        colorKey: "indigo",
        icon: <BarChart3 className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.activeUsers",
        href: "/admin/active-users",
        colorKey: "cyan",
        icon: <Users className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.userStreaks",
        href: "/admin/user-streaks",
        colorKey: "orange",
        icon: <Flame className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.userSubscriptions",
        href: "/admin/user-subscriptions",
        colorKey: "purple",
        icon: <Crown className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.subscriptions",
        href: "/admin/subscriptions",
        colorKey: "yellow",
        icon: <Crown className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.orders",
        href: "/admin/orders",
        colorKey: "orange",
        icon: <ReceiptText className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.coupons",
        href: "/admin/coupons",
        colorKey: "rose",
        icon: <Ticket className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.payments",
        href: "/admin/payments",
        colorKey: "green",
        icon: <CreditCard className="w-5 h-5" />,
      },
    ],
  },
  {
    titleKey: "admin.layout.groupCourses",
    borderColor: "border-amber-300 dark:border-amber-500/40",
    icon: <GraduationCap className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
    items: [
      {
        nameKey: "admin.layout.courses",
        href: "/admin/courses",
        colorKey: "orange",
        icon: <BookOpen className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.challenges",
        href: "/admin/challenges",
        colorKey: "amber",
        icon: <Flame className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.exercises",
        href: "/admin/exercises",
        colorKey: "indigo",
        icon: <Code2 className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.interviewTopics",
        href: "/admin/interview-topics",
        colorKey: "red",
        icon: <Briefcase className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.questionContributions",
        href: "/admin/question-contributions",
        colorKey: "fuchsia",
        icon: <Lightbulb className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.certificates",
        href: "/admin/certificates",
        colorKey: "amber",
        icon: <Award className="w-5 h-5" />,
      },
    ],
  },
  {
    titleKey: "admin.layout.groupBlogs",
    borderColor: "border-indigo-300 dark:border-indigo-500/40",
    icon: <Newspaper className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
    items: [
      {
        nameKey: "admin.layout.blogs",
        href: "/admin/blogs",
        colorKey: "violet",
        icon: <Newspaper className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.documents",
        href: "/admin/documents",
        colorKey: "amber",
        icon: <FileText className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.qna",
        href: "/admin/qna",
        colorKey: "cyan",
        icon: <HelpCircle className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.comments",
        href: "/admin/comments",
        colorKey: "purple",
        icon: <MessageSquare className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.categories",
        href: "/admin/categories",
        colorKey: "emerald",
        icon: <FolderOpen className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.tags",
        href: "/admin/tags",
        colorKey: "blue",
        icon: <Tag className="w-5 h-5" />,
      },
    ],
  },
  {
    titleKey: "admin.layout.groupNotifications",
    borderColor: "border-rose-300 dark:border-rose-500/40",
    icon: <Bell className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
    items: [
      {
        nameKey: "admin.layout.notifications",
        href: "/admin/notifications",
        colorKey: "pink",
        icon: <Bell className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.messages",
        href: "/admin/messages",
        colorKey: "sky",
        icon: <MessageCircle className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.pushNotifications",
        href: "/admin/push-notifications",
        colorKey: "amber",
        icon: <Radio className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.emailTemplates",
        href: "/admin/email-templates",
        colorKey: "purple",
        icon: <Mail className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.emailMarketing",
        href: "/admin/notifications/send",
        colorKey: "rose",
        icon: <Send className="w-5 h-5" />,
      },
    ],
  },
  {
    titleKey: "admin.layout.groupSystem",
    borderColor: "border-teal-300 dark:border-teal-500/40",
    icon: <Settings className="w-4 h-4 text-teal-600 dark:text-teal-400" />,
    items: [
      {
        nameKey: "admin.layout.aiTraining",
        href: "/admin/ai-training",
        colorKey: "purple",
        icon: <Bot className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.scheduledJobs",
        href: "/admin/scheduled-jobs",
        colorKey: "sky",
        icon: <Clock className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.settings",
        href: "/admin/settings",
        colorKey: "slate",
        icon: <Settings className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.ipAccessRules",
        href: "/admin/ip-access-rules",
        colorKey: "red",
        icon: <ShieldAlert className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.caches",
        href: "/admin/caches",
        colorKey: "emerald",
        icon: <Database className="w-5 h-5" />,
      },
      {
        nameKey: "admin.layout.systemMetrics",
        href: "/admin/system-metrics",
        colorKey: "cyan",
        icon: <Activity className="w-5 h-5" />,
      },
    ],
  },
];
