export interface DownloadsFeatureItem {
  title: string;
  description: string;
}

export interface DownloadsFallback {
  page: {
    title: string;
    subtitle: string;
    downloadLabel: string;
  };
  install: {
    badge: string;
    title: string;
    description: string;
    ariaLabel: string;
    installBtn: string;
    installing: string;
    iosBtn: string;
    iosHide: string;
    installed: string;
    installNow: string;
    downloadLabel: string;
    preparing: string;
    iosGuide: {
      before: string;
      share: string;
      middle: string;
      addToHome: string;
      afterMiddle: string;
      add: string;
      end: string;
    };
    errors: {
      installPrompt: string;
      download: string;
    };
  };
  features: {
    instant: DownloadsFeatureItem;
    organized: DownloadsFeatureItem;
  };
}