import type { SiteLocale } from "./types";

export type SiteCopy = {
  skip: string;
  navigation: {
    label: string;
    footerLabel: string;
    mobileLabel: string;
    open: string;
    close: string;
  };
  nav: Record<"home" | "engineering" | "research" | "products", string>;
  language: { label: string; targetLabel: string };
  footerDescription: string;
  states: {
    loading: { title: string; description: string };
    notFound: { title: string; description: string; action: string };
    error: {
      title: string;
      description: string;
      retry: string;
      action: string;
    };
    empty: { title: string; description: string };
    noResults: { title: string; description: string; clear: string };
    unavailable: { title: string; description: string };
  };
};

export const siteCopy: Record<SiteLocale, SiteCopy> = {
  zh: {
    skip: "跳到主要内容",
    navigation: {
      label: "主导航",
      footerLabel: "页脚导航",
      mobileLabel: "移动导航",
      open: "打开导航",
      close: "关闭导航",
    },
    nav: {
      home: "首页",
      engineering: "工程",
      research: "研究",
      products: "产品",
    },
    language: { label: "语言", targetLabel: "Switch to English" },
    footerDescription: "工程、研究与产品的持续构建记录。",
    states: {
      loading: {
        title: "正在整理页面",
        description: "内容正在准备，请稍候。",
      },
      notFound: {
        title: "没有找到这个页面",
        description: "这个地址可能已经变化，或它还没有成为公开页面。",
        action: "返回中文首页",
      },
      error: {
        title: "页面暂时无法完成",
        description: "这次加载没有成功。你可以重试，或先返回首页。",
        retry: "重试",
        action: "返回中文首页",
      },
      empty: {
        title: "这里正在形成",
        description: "当前还没有公开内容。",
      },
      noResults: {
        title: "没有匹配内容",
        description: "当前筛选条件没有找到公开内容。",
        clear: "清除筛选",
      },
      unavailable: {
        title: "暂不提供在线演示",
        description: "静态产品信息仍然完整，在线能力不在当前边界内。",
      },
    },
  },
  en: {
    skip: "Skip to main content",
    navigation: {
      label: "Primary navigation",
      footerLabel: "Footer navigation",
      mobileLabel: "Mobile navigation",
      open: "Open navigation",
      close: "Close navigation",
    },
    nav: {
      home: "Home",
      engineering: "Engineering",
      research: "Research",
      products: "Products",
    },
    language: { label: "Language", targetLabel: "切换至中文" },
    footerDescription:
      "An evolving record of engineering, research, and products.",
    states: {
      loading: {
        title: "Preparing the page",
        description: "Content is being prepared.",
      },
      notFound: {
        title: "This page was not found",
        description: "The address may have changed or is not public.",
        action: "Return to English Home",
      },
      error: {
        title: "The page could not finish",
        description: "This load did not succeed. Retry or return Home.",
        retry: "Retry",
        action: "Return to English Home",
      },
      empty: {
        title: "This track is taking shape",
        description: "No public content is available yet.",
      },
      noResults: {
        title: "No matching content",
        description: "No public content matches the active filters.",
        clear: "Clear filters",
      },
      unavailable: {
        title: "Demo unavailable",
        description:
          "Static product information remains complete; online capability is outside the current boundary.",
      },
    },
  },
};
