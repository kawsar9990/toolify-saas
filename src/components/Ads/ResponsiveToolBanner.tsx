"use client";

import AdBanner from "./AdBanner";

const AD_KEYS = {
  desktop728x90: "0b9931ac6562e0ec02c636c5098397fb",
  tablet300x250: "0bfc4972a480a2b8afe8c2148e8fde1a",
  mobile320x50: "91f3dfa047239a4e5bef69c79d8e3c32",
};

const SCRIPT_HOST = "www.highperformanceformat.com";

export default function ResponsiveToolBanner() {
  return (
    <div className="w-full">
      <AdBanner
        adKey={AD_KEYS.desktop728x90}
        width={728}
        height={90}
        scriptHost={SCRIPT_HOST}
        className="hidden lg:flex"
      />

      <AdBanner
        adKey={AD_KEYS.tablet300x250}
        width={300}
        height={250}
        scriptHost={SCRIPT_HOST}
        className="hidden sm:flex lg:hidden"
      />

      <AdBanner
        adKey={AD_KEYS.mobile320x50}
        width={320}
        height={50}
        scriptHost={SCRIPT_HOST}
        className="flex sm:hidden"
      />
    </div>
  );
}