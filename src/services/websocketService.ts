// Mock WebSocket service for ambulance tracking
export class AmbulanceTracker {
  private callbacks: Set<(data: any) => void> = new Set();
  private interval: NodeJS.Timeout | null = null;

  connect() {
    console.log('WebSocket connected (mock)');
    // Simulate real-time updates every 3 seconds
    this.interval = setInterval(() => {
      this.simulateUpdate();
    }, 3000);
  }

  disconnect() {
    console.log('WebSocket disconnected');
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  onUpdate(callback: (data: any) => void) {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  private simulateUpdate() {
    const update = {
      ambulanceId: `AMB-${String(Math.floor(Math.random() * 3) + 1).padStart(3, '0')}`,
      location: {
        lat: 30.7333 + (Math.random() - 0.5) * 0.1,
        lng: 76.7794 + (Math.random() - 0.5) * 0.1,
      },
      status: ['active', 'available', 'maintenance'][Math.floor(Math.random() * 3)],
      eta: Math.floor(Math.random() * 20) + 5,
      timestamp: new Date().toISOString(),
    };

    this.callbacks.forEach(callback => callback(update));
  }
}

export const ambulanceTracker = new AmbulanceTracker();