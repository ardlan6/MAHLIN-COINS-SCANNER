type Task<T> = () => Promise<T>;

export class WorkerPool {
  private queue: Task<any>[] = [];
  private active = 0;
  private maxConcurrent: number;
  private maxQueue: number;
  private stopped = false;

  constructor(concurrency: number, queueSize = 1000) {
    this.maxConcurrent = concurrency;
    this.maxQueue = queueSize;
  }

  push<T>(task: Task<T>): Promise<T> {
    if (this.queue.length >= this.maxQueue) {
      this.queue.shift();
    }
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => { try { resolve(await task()); } catch (e) { reject(e); } });
      this.tick();
    });
  }

  stop() { this.stopped = true; this.queue = []; }

  clear() { this.queue = []; }

  private tick() {
    while (this.active < this.maxConcurrent && this.queue.length > 0 && !this.stopped) {
      const t = this.queue.shift()!;
      this.active++;
      t().finally(() => { this.active--; this.tick(); });
    }
  }
}