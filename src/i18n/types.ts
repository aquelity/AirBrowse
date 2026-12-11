export interface I18nMessages {
  cli: {
    tagline: string;
    usageTitle: string;
    commands: {
      serve: string;
      init: string;
      doctor: string;
      stats: string;
      ui: string;
    };
    unknownCommand: (cmd: string) => string;
    uiNotReady: string;
  };
  doctor: {
    title: string;
    nodeVersion: string;
    provider: string;
    apiKey: string;
    keyConfigured: (masked: string) => string;
    keyMissing: string;
    decisionDisabled: string;
    browser: string;
    browserFound: (label: string) => string;
    browserMissing: string;
    profileDir: string;
    proxy: string;
    proxyNone: string;
    liveCheckStart: string;
    liveCheckOk: (latencyMs: number, tokens: number) => string;
    liveCheckFail: (reason: string) => string;
    liveCheckSkipped: string;
    allPassed: string;
    hasWarnings: string;
  };
  stats: {
    title: (windowLabel: string) => string;
    windowToday: string;
    window7d: string;
    windowAll: string;
    empty: string;
    resetDone: string;
    totalCalls: string;
    totalSteps: string;
    savedTurns: string;
    contextSaved: string;
    efficiencyMeter: string;
    deterministicRate: string;
    avgDistillTokens: string;
    distillHealthy: string;
    distillOverBudget: string;
    googleFreeQuota: string;
    decisionCost: string;
    avgLatency: string;
    successRate: string;
    byTool: string;
    byProvider: string;
    byDomain: string;
    colName: string;
    colCount: string;
    colSaved: string;
    colRatio: string;
    colAvgTime: string;
  };
  init: {
    title: string;
    detectedBrowser: (label: string) => string;
    noBrowserDetected: string;
    snippetHeader: string;
    nextStepHint: string;
  };
}
