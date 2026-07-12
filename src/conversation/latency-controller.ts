export interface LatencyMetric {
  step: string;
  durationMs: number;
}

export class LatencyController {
  private startTimeMap: Map<string, number> = new Map();
  private history: LatencyMetric[] = [];

  startStep(stepName: string) {
    this.startTimeMap.set(stepName, performance.now());
  }

  endStep(stepName: string): number {
    const start = this.startTimeMap.get(stepName);
    if (start === undefined) return 0;
    
    const duration = Math.round(performance.now() - start);
    this.history.push({ step: stepName, durationMs: duration });
    this.startTimeMap.delete(stepName);
    
    // Log performance metrics
    console.log(`[Performance] ${stepName} completed in ${duration}ms`);
    return duration;
  }

  getMetrics(): LatencyMetric[] {
    return [...this.history];
  }

  clear() {
    this.history = [];
    this.startTimeMap.clear();
  }
}

export const latencyController = new LatencyController();
