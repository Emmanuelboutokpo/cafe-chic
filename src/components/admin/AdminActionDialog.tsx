"use client";

import type { FormEventHandler, ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AdminActionDialogBaseProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isPending?: boolean;
  confirmDisabled?: boolean;
  contentClassName?: string;
};

type AdminActionDialogProps =
  | (AdminActionDialogBaseProps & {
      action: "create" | "edit";
      children: ReactNode;
      onSubmit: FormEventHandler<HTMLFormElement>;
      onConfirm?: never;
    })
  | (AdminActionDialogBaseProps & {
      action: "delete";
      onConfirm: () => void;
      onSubmit?: never;
    });

const actionIcons: Record<AdminActionDialogProps["action"], LucideIcon> = {
  create: Plus,
  edit: Pencil,
  delete: Trash2,
};

function AdminActionDialog(props: AdminActionDialogProps) {
  const Icon = actionIcons[props.action];
  const isDelete = props.action === "delete";
  const confirmLabel = props.confirmLabel
    ?? (isDelete ? "Supprimer" : props.action === "edit" ? "Enregistrer" : "Créer");
  const cancelLabel = props.cancelLabel ?? "Annuler";
  const contentClassName = cn(
    "rounded-2xl border-gray-200 bg-white text-gray-900 shadow-2xl",
    isDelete ? "sm:max-w-md" : "max-h-[90vh] overflow-y-auto sm:max-w-xl",
    props.contentClassName
  );

  if (isDelete) {
    return (
      <AlertDialog open={props.open} onOpenChange={props.onOpenChange}>
        <AlertDialogContent className={contentClassName}>
          <AlertDialogHeader className="text-left">
            <div className="mb-1 flex size-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Icon size={20} />
            </div>
            <AlertDialogTitle>{props.title}</AlertDialogTitle>
            <AlertDialogDescription>{props.description}</AlertDialogDescription>
          </AlertDialogHeader>
          {props.children}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={props.isPending}>{cancelLabel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={props.isPending || props.confirmDisabled}
              onClick={props.onConfirm}
              className="bg-[#ecadad] text-white hover:bg-[#df2228]"

            >
              {props.isPending ? "Suppression..." : confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className={contentClassName}>
        <form onSubmit={props.onSubmit} className="space-y-5">
          <DialogHeader>
            <div className="mb-1 flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
              <Icon size={20} />
            </div>
            <DialogTitle>{props.title}</DialogTitle>
            <DialogDescription>{props.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">{props.children}</div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={props.isPending}
              onClick={() => props.onOpenChange(false)}
            >
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              disabled={props.isPending || props.confirmDisabled}
              className="bg-[#0C3D21] text-white hover:bg-[#072B17]"
            >
              {props.isPending ? "Enregistrement..." : confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { AdminActionDialog };
