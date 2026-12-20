import { Conversation } from "./types";

export type FilterTab = "all" | "unread" | "groups" | "admin" | "users";

interface ConversationTabsProps {
  activeTab: FilterTab;
  onSelectTab: (tab: FilterTab) => void;
  conversations: Conversation[];
  showUsersTab?: boolean;
}

export default function ConversationTabs({
  activeTab,
  onSelectTab,
  conversations,
  showUsersTab = false,
}: ConversationTabsProps) {
  const unreadCount = conversations.filter((c) => (c.unreadCount || 0) > 0).length;

  return (
    <div className="flex items-center gap-1 p-2 border-b border-border overflow-x-auto text-xs font-semibold">
      <button
        type="button"
        onClick={() => onSelectTab("all")}
        className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
          activeTab === "all"
            ? "bg-accent text-white shadow-xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        Tất cả
      </button>
      <button
        type="button"
        onClick={() => onSelectTab("unread")}
        className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
          activeTab === "unread"
            ? "bg-accent text-white shadow-xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <span>Chưa đọc</span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold leading-none select-none shrink-0">
            {unreadCount}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => onSelectTab("groups")}
        className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
          activeTab === "groups"
            ? "bg-accent text-white shadow-xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        Nhóm học
      </button>
      <button
        type="button"
        onClick={() => onSelectTab("admin")}
        className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
          activeTab === "admin"
            ? "bg-accent text-white shadow-xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        Quản trị
      </button>
      {showUsersTab && (
        <button
          type="button"
          onClick={() => onSelectTab("users")}
          className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "users"
              ? "bg-accent text-white shadow-xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          Người dùng
        </button>
      )}
    </div>
  );
}
