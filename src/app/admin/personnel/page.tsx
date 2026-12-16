"use client";

import React, { useMemo, useState, type FormEvent } from "react";
import {
  Home, Utensils, Box, BookOpen, Truck, Receipt, Users, BarChart3,
  Settings, Bell, Calendar, ChevronDown, Crown, Search, Plus,
  Pencil, Trash2, UserPlus, Cake, RefreshCw, UserX, Briefcase,
  MoreHorizontal, Download
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminActionDialog } from "@/components/admin/AdminActionDialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCafeStore } from "@/store";
import { employeeRoles, employeeStatuses, upcomingStaffEvents } from "@/data/common.data";
import type { Employee as CafeEmployee } from "@/types/cafe";

type Employee = CafeEmployee & {
  roleIcon: LucideIcon;
  roleColor: string;
  statusColor: string;
};

type EmployeeForm = Pick<CafeEmployee, "name" | "role" | "phone" | "email" | "status">;

const roleAppearance: Record<string, { icon: LucideIcon; color: string }> = {
  Administrateur: { icon: Crown, color: "bg-amber-50 text-amber-800" },
  Manager: { icon: Briefcase, color: "bg-violet-50 text-violet-800" },
  Cuisinier: { icon: Utensils, color: "bg-emerald-50 text-emerald-800" },
  Serveuse: { icon: Users, color: "bg-orange-50 text-orange-800" },
  Caissier: { icon: Receipt, color: "bg-blue-50 text-blue-800" },
};
const emptyEmployeeForm: EmployeeForm = {
  name: "",
  role: "Serveuse",
  phone: "",
  email: "",
  status: "Actif",
};

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

const eventIcons: Record<string, LucideIcon> = { birthday: Cake, calendar: Calendar, renewal: RefreshCw };
const upcomingEvents = upcomingStaffEvents.map((event) => ({
  ...event,
  desc: event.description,
  icon: eventIcons[event.icon] ?? Calendar,
}));

export default function AdminPersonnelPage() {
  const cafeEmployees = useCafeStore((state) => state.employees);
  const setCafeEmployees = useCafeStore((state) => state.setEmployees);
  const employees: Employee[] = cafeEmployees.map((employee) => {
    const appearance = roleAppearance[employee.role] ?? roleAppearance.Serveuse;
    return {
      ...employee,
      roleIcon: appearance.icon,
      roleColor: appearance.color,
      statusColor: employee.status === "Actif" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800",
    };
  });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [employeeForm, setEmployeeForm] = useState<EmployeeForm>(emptyEmployeeForm);

  const filteredEmployees = useMemo(() => employees.filter((employee) => {
    const matchesSearch = `${employee.name} ${employee.id} ${employee.email}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesRole = roleFilter === "all" || employee.role === roleFilter;
    const matchesStatus = statusFilter === "all" || employee.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  }), [employees, roleFilter, search, statusFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pageEmployees = filteredEmployees.slice((page - 1) * pageSize, page * pageSize);

  const openEmployeeDialog = (employee?: Employee) => {
    setEditingEmployee(employee ?? null);
    setEmployeeForm(employee
      ? { name: employee.name, role: employee.role, phone: employee.phone, email: employee.email, status: employee.status }
      : emptyEmployeeForm);
    setEmployeeDialogOpen(true);
  };

  const saveEmployee = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextEmployeeValues = {
      ...employeeForm,
      name: employeeForm.name.trim(),
      email: employeeForm.email.trim(),
      phone: employeeForm.phone.trim(),
    };

    if (editingEmployee) {
      setCafeEmployees((current) => current.map((employee) =>
        employee.id === editingEmployee.id ? { ...employee, ...nextEmployeeValues } : employee
      ));
    } else {
      const lastId = Math.max(0, ...employees.map((employee) => Number(employee.id.replace("EMP-", ""))));
      setCafeEmployees((current) => [
        ...current,
        {
          ...nextEmployeeValues,
          id: `EMP-${String(lastId + 1).padStart(3, "0")}`,
          avatar: cafeEmployees[0]?.avatar ?? "",
        },
      ]);
    }

    setEmployeeDialogOpen(false);
    setEditingEmployee(null);
  };

  const deleteEmployee = () => {
    if (!deletingEmployee || employees.length <= 1) return;
    setCafeEmployees((current) => current.filter((employee) => employee.id !== deletingEmployee.id));
    setDeletingEmployee(null);
  };

  const exportEmployees = () => {
    const rows = [
      ["Identifiant", "Nom", "Rôle", "Téléphone", "Email", "Statut"],
      ...filteredEmployees.map((employee) => [
        employee.id,
        employee.name,
        employee.role,
        employee.phone,
        employee.email,
        employee.status,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "personnel.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="personnel" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <Users size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Gestion du personnel</h1>
              <p className="text-gray-500 mt-0.5 text-sm">Gérez les employés, rôles, accès et activités de votre restaurant.</p>
            </div>
          </div>
          
          <div className="flex max-w-full flex-wrap items-center gap-2 sm:gap-3 sm:justify-end">
            <button className="bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Calendar size={16} className="text-gray-500" /> Lun. 08 Déc. 2026 <ChevronDown size={14} />
            </button>
            <button className="relative p-2.5 bg-white rounded-full shadow-sm text-gray-600 border border-gray-200">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop" alt="Admin" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
          </div>
        </header>

        {/* 1. KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          <StaffKpiCard 
            title="Employés totaux" 
            value={String(employees.length)} 
            icon={<Users size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
          <StaffKpiCard 
            title="Postes / Rôles" 
            value={String(new Set(employees.map((employee) => employee.role)).size)} 
            icon={<Briefcase size={22} className="text-[#B45309]" />}
            bgColor="bg-[#FFFBF0]"
            iconBg="bg-[#FCE9BC]"
          />
          <StaffKpiCard 
            title="Employés actifs" 
            value={String(employees.filter((employee) => employee.status === "Actif").length)} 
            icon={<UserPlus size={22} className="text-[#B91C1C]" />}
            bgColor="bg-[#FFF5F5]"
            iconBg="bg-[#FED7D7]"
          />
          <StaffKpiCard 
            title="Inactifs / Suspendus" 
            value={String(employees.filter((employee) => employee.status !== "Actif").length)} 
            icon={<UserX size={22} className="text-[#6D28D9]" />}
            bgColor="bg-[#F5F3FF]"
            iconBg="bg-[#EDE9FE]"
          />
        </div>

        {/* 2. LAYOUT PRINCIPAL */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6 items-start">
          
          {/* Colonne Gauche (2/3) : Tableau du personnel */}
          <div className="min-w-0 xl:col-span-2 bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-gray-100">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                <Users size={20} className="text-[#0C3D21]" /> Liste du personnel
              </h3>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={exportEmployees} className="h-9 border-gray-200 bg-white text-gray-700">
                  <Download size={15} /> Exporter CSV
                </Button>
                <Button type="button" onClick={() => openEmployeeDialog()} className="h-9 bg-[#0C3D21] text-xs font-bold text-white hover:bg-[#072B17]">
                <Plus size={14} /> Nouvel employé
                </Button>
              </div>
            </div>

            {/* Filtres */}
            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <Input 
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Rechercher un employé..." 
                  aria-label="Rechercher un employé"
                  className="h-10 border-gray-200 bg-gray-50 pl-9 text-sm focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </div>
              <Select value={roleFilter} onValueChange={(value) => { setRoleFilter(value); setCurrentPage(1); }}>
                <SelectTrigger className="h-10 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Tous les rôles" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="all">Tous les rôles</SelectItem>
                  {employeeRoles.map((role) => <SelectItem key={role} value={role}>{role}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); setCurrentPage(1); }}>
                <SelectTrigger className="h-10 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {employeeStatuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 md:hidden">
              {pageEmployees.length ? pageEmployees.map((employee) => (
                <article key={employee.id} className="rounded-2xl border border-gray-100 p-3">
                  <div className="flex items-center gap-3">
                    <img src={employee.avatar} alt="" className="h-11 w-11 rounded-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900">{employee.name}</p>
                      <p className="text-xs text-gray-500">{employee.id}</p>
                    </div>
                    <EmployeeActions
                      employee={employee}
                      onEdit={() => openEmployeeDialog(employee)}
                      onDelete={() => setDeletingEmployee(employee)}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="outline" className={`border-transparent ${employee.roleColor}`}>{employee.role}</Badge>
                    <Badge variant="outline" className={`border-transparent ${employee.statusColor}`}>{employee.status}</Badge>
                  </div>
                  <p className="mt-3 truncate text-xs text-gray-600">{employee.phone} · {employee.email}</p>
                </article>
              )) : <p className="rounded-2xl bg-gray-50 p-8 text-center text-sm text-gray-500">Aucun employé ne correspond à ces filtres.</p>}
            </div>

            <div className="hidden overflow-x-auto rounded-2xl border border-gray-100 md:block">
              <Table className="min-w-[760px]">
                <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                  <TableRow className="border-0 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                    <TableHead className="px-3">Employé</TableHead>
                    <TableHead className="px-3">Rôle</TableHead>
                    <TableHead className="px-3">Téléphone</TableHead>
                    <TableHead className="px-3">Email</TableHead>
                    <TableHead className="px-3">Statut</TableHead>
                    <TableHead className="px-3 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageEmployees.length ? pageEmployees.map((employee) => {
                    const RoleIcon = employee.roleIcon;
                    return (
                      <TableRow key={employee.id} className="border-0 even:bg-gray-50/50 hover:bg-emerald-50/50">
                        <TableCell className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <img src={employee.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-gray-900">{employee.name}</span>
                              <span className="text-xs text-gray-500">{employee.id}</span>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-3">
                          <Badge variant="outline" className={`gap-1 border-transparent ${employee.roleColor}`}>
                            <RoleIcon size={12} /> {employee.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-3 text-gray-600">{employee.phone}</TableCell>
                        <TableCell className="px-3 text-gray-600">{employee.email}</TableCell>
                        <TableCell className="px-3">
                          <Badge variant="outline" className={`border-transparent ${employee.statusColor}`}>{employee.status}</Badge>
                        </TableCell>
                        <TableCell className="px-3 text-right">
                          <EmployeeActions
                            employee={employee}
                            onEdit={() => openEmployeeDialog(employee)}
                            onDelete={() => setDeletingEmployee(employee)}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  }) : (
                    <TableRow className="border-0">
                      <TableCell colSpan={6} className="h-28 text-center text-sm text-gray-500">
                        Aucun employé ne correspond à ces filtres.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-3 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-gray-500">
                <span>Afficher</span>
                <Select value={String(pageSize)} onValueChange={(value) => { setPageSize(Number(value)); setCurrentPage(1); }}>
                  <SelectTrigger className="h-8 w-[78px] bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    {[5, 10, 20].map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
                  </SelectContent>
                </Select>
                <span>sur {filteredEmployees.length}</span>
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="text-gray-500">
                  {filteredEmployees.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredEmployees.length)} sur {filteredEmployees.length}
                </span>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setCurrentPage(page - 1)}>Précédent</Button>
                  <Button type="button" size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setCurrentPage(page + 1)}>Suivant</Button>
                </div>
              </div>
            </div>
          </div>

          {/* Colonne Droite (1/3) : Événements */}
          <div className="space-y-6">
            
            {/* Prochains événements */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2 mb-4">
                <Calendar size={18} className="text-[#0C3D21]" /> Prochains événements
              </h3>
              
              <div className="space-y-3">
                {upcomingEvents.map((ev, idx) => {
                  const Icon = ev.icon;
                  return (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${ev.color}`}>
                          <Icon size={16} />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-gray-900">{ev.title}</p>
                          <p className="text-[10px] text-gray-500">{ev.desc}</p>
                        </div>
                      </div>
                      <ChevronDown size={14} className="text-gray-400 -rotate-90" />
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

      </main>

      <AdminActionDialog
        action={editingEmployee ? "edit" : "create"}
        open={employeeDialogOpen}
        onOpenChange={(open) => {
          setEmployeeDialogOpen(open);
          if (!open) setEditingEmployee(null);
        }}
        title={editingEmployee ? "Modifier un employé" : "Ajouter un employé"}
        description="Renseignez les informations professionnelles de l’employé."
        onSubmit={saveEmployee}
        confirmLabel={editingEmployee ? "Enregistrer les modifications" : "Ajouter l’employé"}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Nom complet
            <Input required value={employeeForm.name} onChange={(event) => setEmployeeForm((current) => ({ ...current, name: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Rôle
            <Select value={employeeForm.role} onValueChange={(value) => {
              const role = employeeRoles.find((item) => item === value);
              if (role) setEmployeeForm((current) => ({ ...current, role }));
            }}>
              <SelectTrigger className="w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"><SelectValue /></SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {employeeRoles.map((role) => <SelectItem key={role} value={role}>{role}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Téléphone
            <Input required value={employeeForm.phone} onChange={(event) => setEmployeeForm((current) => ({ ...current, phone: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Email
            <Input required type="email" value={employeeForm.email} onChange={(event) => setEmployeeForm((current) => ({ ...current, email: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700 sm:col-span-2">
            Statut
            <Select value={employeeForm.status} onValueChange={(value) => {
              const status = employeeStatuses.find((item) => item === value);
              if (status) setEmployeeForm((current) => ({ ...current, status }));
            }}>
              <SelectTrigger className="w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"><SelectValue /></SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {employeeStatuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
        </div>
      </AdminActionDialog>

      <AdminActionDialog
        action="delete"
        open={deletingEmployee !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingEmployee(null);
        }}
        title="Supprimer cet employé ?"
        description={deletingEmployee
          ? `« ${deletingEmployee.name} » sera retiré de la liste du personnel.`
          : "Cet employé sera retiré de la liste."}
        confirmDisabled={employees.length <= 1}
        onConfirm={deleteEmployee}
      />
    </div>
  );
}

function EmployeeActions({
  employee,
  onEdit,
  onDelete,
}: {
  employee: Employee;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Actions pour ${employee.name}`} className="text-gray-500 hover:bg-gray-100">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 border-gray-200 bg-white text-gray-900 shadow-xl">
        <DropdownMenuItem onSelect={onEdit} className="text-emerald-700 focus:bg-emerald-50 focus:text-emerald-800 [&_svg]:text-emerald-700">
          <Pencil /> Modifier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete} className="text-red-600 focus:bg-red-50 focus:text-red-700 [&_svg]:text-red-600">
          <Trash2 /> Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function StaffKpiCard({ title, value, icon, bgColor, iconBg }: any) {
  return (
    <div className={`${bgColor} rounded-2xl p-4 border border-white shadow-sm flex items-center gap-4`}>
      <div className={`${iconBg} p-3 rounded-xl shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-600 mb-0.5">{title}</p>
        <p className="text-xl font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}