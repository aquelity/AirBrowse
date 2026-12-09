export interface AboutProductItem {
  code: string;
  name: string;
  tags: string[];
  desc: string;
  url: string;
  ctaText?: string;
  logoUrl?: string;
}

export const LOCAL_PRODUCT_LOGOS: Record<string, string> = {
  prompulse: '/assets/products/prompulse.png',
  noppima: '/assets/products/noppima.png',
  kaluli: '/assets/products/kaluli.png',
  method: '/assets/products/method.png',
  'ai-experience-system': '/assets/products/method.png',
  ai_experience_system: '/assets/products/method.png',
  'project-memory-system': '/assets/products/method.png',
  project_memory_system: '/assets/products/method.png',
};

export const MORE_PRODUCTS_ZH: AboutProductItem[] = [
  {
    code: 'prompulse',
    name: 'PromPulse',
    tags: ['浏览器插件'],
    desc: '人-AI 协同增效平台，把好用的提示词、AI 回答与网页资料收在一起，跨平台复用',
    url: 'https://prompulse.ai/cn/',
    ctaText: '立即体验',
    logoUrl: '/assets/products/prompulse.png',
  },
  {
    code: 'noppima',
    name: 'Noppima',
    tags: ['Android · iOS'],
    desc: '记录所思、收藏所见，把闪过的想法、文章与图片先收下来，再按自己的节奏整理',
    url: 'https://noppima.com/cn/',
    ctaText: '立即体验',
    logoUrl: '/assets/products/noppima.png',
  },
  {
    code: 'kaluli',
    name: '卡录里卡券管家',
    tags: ['生活工具'],
    desc: '卡券不忘用、生活少浪费，统一管理分散的优惠券、会员卡、储值卡与积分',
    url: 'https://danbohu.com/kaluli/',
    ctaText: '立即体验',
    logoUrl: '/assets/products/kaluli.png',
  },
  {
    code: 'ai-experience-system',
    name: 'AI 经验体系',
    tags: ['开源方法论 01'],
    desc: '把真实踩坑、排障办法与专项流程沉淀为可复用的 AI 经验资产，多项目持续积累',
    url: 'https://github.com/aquelity/AI-experience-system',
    ctaText: '立即体验',
    logoUrl: '/assets/products/method.png',
  },
  {
    code: 'project-memory-system',
    name: '项目记忆体系',
    tags: ['开源方法论 02'],
    desc: '分离项目当前真相与历史取舍，让 AI 接手复杂工程时跨会话不失忆',
    url: 'https://github.com/aquelity/project-memory-system',
    ctaText: '立即体验',
    logoUrl: '/assets/products/method.png',
  },
];

export const MORE_PRODUCTS_EN: AboutProductItem[] = [
  {
    code: 'prompulse',
    name: 'PromPulse',
    tags: ['Browser Extension'],
    desc: 'Human-AI collaboration platform to keep prompts, useful AI answers, and web context together across AI tools',
    url: 'https://prompulse.ai/',
    ctaText: 'Try Now',
    logoUrl: '/assets/products/prompulse.png',
  },
  {
    code: 'noppima',
    name: 'Noppima',
    tags: ['Android · iOS'],
    desc: 'Save passing ideas, articles to finish, and images worth keeping — organize them at your own pace',
    url: 'https://noppima.com/',
    ctaText: 'Try Now',
    logoUrl: '/assets/products/noppima.png',
  },
  {
    code: 'ai-experience-system',
    name: 'AI Experience System',
    tags: ['Open Source 01'],
    desc: 'Turn verified pitfalls, fixes, and workflows into reusable file-based assets for AI agents',
    url: 'https://github.com/aquelity/AI-experience-system',
    ctaText: 'Try Now',
    logoUrl: '/assets/products/method.png',
  },
  {
    code: 'project-memory-system',
    name: 'Project Memory System',
    tags: ['Open Source 02'],
    desc: 'Keep current truth and past architectural decisions distinct so AI never loses project context',
    url: 'https://github.com/aquelity/project-memory-system',
    ctaText: 'Try Now',
    logoUrl: '/assets/products/method.png',
  },
];
