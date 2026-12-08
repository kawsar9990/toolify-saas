import type { useSwal } from "@/context/SwalContext";

type SwalInstance = ReturnType<typeof useSwal>;

export function createSubmitAlertMiddleware(swal: SwalInstance) {
  return {
    confirmSubmit: (title = "Are you sure?", text?: string) =>
      swal.showConfirmation({
        title,
        text: text ?? "Do you want to continue?",
        icon: "question",
        confirmButtonText: "Yes, Submit",
        cancelButtonText: "Cancel",
      }),

    showSubmitted: (title = "Success!", text?: string) =>
      swal.showSuccess(title, text ?? "Your information was submitted."),

    showSubmitError: (title = "Submission Failed!", text?: string) =>
      swal.showError(title, text ?? "Please try again."),
  };
}