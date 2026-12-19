"use client";

import { useState } from "react";
import { useRole } from "@/hooks/useRole";
import { RoleDetailResponse } from "@/types/role";
import { Shield, CheckCircle2 } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import {
  CreateRoleModal,
  RolesHeader,
  RolesSearchBar,
  RolesTable,
  UpdateRoleModal,
} from "@/components/admin/roles";

export default function RolesPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleDetailResponse | null>(null);
  const { roles, isLoading, searchQuery, setSearchQuery, refresh } = useRole();

  const handleEdit = (role: RoleDetailResponse) => {
    setSelectedRole(role);
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
      <RolesHeader
        totalCount={roles.length}
        onCreate={() => setIsCreateOpen(true)}
        onRefresh={refresh}
        isLoading={isLoading}
      />

      <AdminStatsGrid
        columns={2}
        isLoading={isLoading && roles.length === 0}
        items={[
          {
            label: "Tổng vai trò",
            value: roles.length,
            icon: Shield,
            accent: "primary",
          },
          {
            label: "Vai trò hệ thống",
            value: roles.filter((r) => ["ADMIN", "USER", "MENTOR"].includes(r.name?.toUpperCase?.() || "")).length,
            icon: CheckCircle2,
            accent: "emerald",
          },
        ]}
      />

      <RolesSearchBar
        searchQuery={searchQuery}
        onChange={setSearchQuery}
        onClear={() => setSearchQuery("")}
      />

      <RolesTable
        roles={roles}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onEdit={handleEdit}
      />

      <CreateRoleModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={refresh}
      />

      <UpdateRoleModal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedRole(null);
        }}
        role={selectedRole}
        onSuccess={refresh}
      />
    </div>
  );
}
