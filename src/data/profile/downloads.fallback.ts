import type { DownloadsFallback } from "@/types/profile/downloads.types";

export const FALLBACK_DOWNLOADS: DownloadsFallback = {
  page: {
    title: "Install Toolify & Access Downloads",
    subtitle:
      "Install Toolify like an app and find all your downloads in one place.",
    downloadLabel: "Download Package",
  },
  install: {
    badge: "Toolify App",
    title: "Install Toolify",
    description:
      "Add Toolify to your home screen or desktop and open it in one tap, no browser tabs needed.",
    ariaLabel: "App installation and downloads",
    installBtn: "Install App",
    installing: "Installing...",
    iosBtn: "Install on iOS",
    iosHide: "Hide iOS Steps",
    installed: "Installed",
    installNow: "Install Now",
    downloadLabel: "Download",
    preparing: "Preparing...",
    iosGuide: {
      before: "Tap ",
      share: "Share",
      middle: " in Safari, select ",
      addToHome: "Add to Home Screen",
      afterMiddle: ", and tap ",
      add: "Add",
      end: ".",
    },
    errors: {
      installPrompt: "Unable to open the install prompt. Try again.",
      download: "Download could not be started. Please try again.",
    },
  },
  features: {
    instant: {
      title: "Opens Instantly",
      description:
        "Launch Toolify in its own window and jump straight to your favorite tools.",
    },
    organized: {
      title: "Downloads, Organized",
      description:
        "Your converted and exported files stay easy to find, right next to the app.",
    },
  },
};