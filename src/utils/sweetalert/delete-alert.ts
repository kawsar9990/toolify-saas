import type { useSwal } from "@/context/SwalContext";

type SwalInstance = ReturnType<typeof useSwal>;

export function createDeleteAlertMiddleware(swal: SwalInstance) {
  return {
    confirmDelete: (title = "Are you sure?", text?: string) =>
      swal.showConfirmation({
        title,
        text: text ?? "You won't be able to revert this!",
        icon: "warning",
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#64748b",
      }),

    showDeleted: (title = "Deleted!", text?: string) =>
      swal.showSuccess(title, text ?? "Your item has been deleted."),

    showDeleteError: (title = "Delete Failed!", text?: string) =>
      swal.showError(title, text ?? "Something went wrong."),
  };
}