// Each room has either a countdown or a pending turn transition.
export class TimerManager {
  private timers = new Map<string, NodeJS.Timeout>();

  schedule(roomId: string, delay: number, enqueue: (action: () => Promise<void>) => void,
           action: () => Promise<void>) {
    this.stopTimers(roomId);
    const timer = setTimeout(() => enqueue(async () => {
      if (this.timers.get(roomId) !== timer) return;
      this.timers.delete(roomId);
      await action();
    }), delay);
    this.timers.set(roomId, timer);
  }

  stopTimers(roomId: string) {
    clearTimeout(this.timers.get(roomId));
    this.timers.delete(roomId);
  }
}
