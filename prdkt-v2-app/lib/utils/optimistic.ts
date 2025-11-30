/**
 * Optimistic Update System
 *
 * Provides instant UI updates with automatic rollback on failure
 */

export interface OptimisticUpdate<T> {
  id: string;
  update: () => void;
  rollback: () => void;
  timestamp: number;
  data: T;
}

class OptimisticUpdateManager {
  private updates: Map<string, OptimisticUpdate<unknown>> = new Map();
  private queue: string[] = [];

  /**
   * Create an optimistic update with automatic rollback
   */
  create<T>(
    id: string,
    update: () => void,
    rollback: () => void,
    data: T
  ): OptimisticUpdate<T> {
    const optimisticUpdate: OptimisticUpdate<T> = {
      id,
      update,
      rollback,
      timestamp: Date.now(),
      data,
    };

    // Store the update
    this.updates.set(id, optimisticUpdate);
    this.queue.push(id);

    // Execute the optimistic update immediately
    update();

    return optimisticUpdate;
  }

  /**
   * Confirm an optimistic update (remove from pending)
   */
  confirm(id: string): void {
    this.updates.delete(id);
    this.queue = this.queue.filter((qid) => qid !== id);
  }

  /**
   * Rollback an optimistic update
   */
  rollback(id: string): void {
    const update = this.updates.get(id);
    if (update) {
      update.rollback();
      this.updates.delete(id);
      this.queue = this.queue.filter((qid) => qid !== id);
    }
  }

  /**
   * Rollback all pending updates
   */
  rollbackAll(): void {
    this.queue.forEach((id) => {
      const update = this.updates.get(id);
      if (update) {
        update.rollback();
      }
    });

    this.updates.clear();
    this.queue = [];
  }

  /**
   * Get pending update by ID
   */
  get<T>(id: string): OptimisticUpdate<T> | undefined {
    return this.updates.get(id) as OptimisticUpdate<T> | undefined;
  }

  /**
   * Get all pending updates
   */
  getAll(): OptimisticUpdate<unknown>[] {
    return Array.from(this.updates.values());
  }

  /**
   * Check if update exists
   */
  has(id: string): boolean {
    return this.updates.has(id);
  }

  /**
   * Get count of pending updates
   */
  count(): number {
    return this.updates.size;
  }

  /**
   * Clear old updates (older than 30 seconds)
   */
  clearOld(): void {
    const now = Date.now();
    const threshold = 30000; // 30 seconds

    Array.from(this.updates.entries()).forEach(([id, update]) => {
      if (now - update.timestamp > threshold) {
        console.warn('Clearing old optimistic update:', id);
        this.updates.delete(id);
        this.queue = this.queue.filter((qid) => qid !== id);
      }
    });
  }
}

// Singleton instance
export const optimisticUpdates = new OptimisticUpdateManager();

/**
 * Helper function to wrap an async operation with optimistic updates
 */
export async function withOptimisticUpdate<T, R>(
  id: string,
  optimisticUpdate: () => void,
  rollbackUpdate: () => void,
  asyncOperation: () => Promise<R>,
  data: T
): Promise<R> {
  // Create optimistic update
  optimisticUpdates.create(id, optimisticUpdate, rollbackUpdate, data);

  try {
    // Execute async operation
    const result = await asyncOperation();

    // Confirm on success
    optimisticUpdates.confirm(id);

    return result;
  } catch (error) {
    // Rollback on failure
    optimisticUpdates.rollback(id);

    // Re-throw error for caller to handle
    throw error;
  }
}

/**
 * Retry logic with exponential backoff
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries - 1) {
        // Calculate delay with exponential backoff and jitter
        const delay = initialDelay * Math.pow(2, attempt) + Math.random() * 1000;

        console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay.toFixed(0)}ms`);

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Operation failed after retries');
}

/**
 * Conflict resolution strategies
 */
export enum ConflictStrategy {
  /** Use server state (discard local changes) */
  SERVER_WINS = 'server_wins',

  /** Use local state (keep optimistic changes) */
  CLIENT_WINS = 'client_wins',

  /** Merge states (combine changes) */
  MERGE = 'merge',

  /** Prompt user to resolve */
  MANUAL = 'manual',
}

export interface ConflictResolution<T> {
  strategy: ConflictStrategy;
  localState: T;
  serverState: T;
  resolvedState?: T;
}

/**
 * Resolve conflicts between optimistic and server state
 */
export function resolveConflict<T extends Record<string, unknown>>(
  resolution: ConflictResolution<T>
): T {
  switch (resolution.strategy) {
    case ConflictStrategy.SERVER_WINS:
      return resolution.serverState;

    case ConflictStrategy.CLIENT_WINS:
      return resolution.localState;

    case ConflictStrategy.MERGE:
      // Simple merge: server state + local changes
      return {
        ...resolution.serverState,
        ...resolution.localState,
      };

    case ConflictStrategy.MANUAL:
      if (resolution.resolvedState) {
        return resolution.resolvedState;
      }
      // Fallback to server state if no manual resolution provided
      console.warn('Manual resolution requested but no resolved state provided');
      return resolution.serverState;

    default:
      return resolution.serverState;
  }
}
