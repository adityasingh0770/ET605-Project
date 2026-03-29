/**
 * Telemetry module with retry queue.
 * Failed payloads are persisted to localStorage and retried on next session init.
 */

const RETRY_QUEUE_KEY = 'its_telemetry_retry_queue';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

export interface TelemetryPayload {
  student_id: string;
  session_id: string;
  chapter_id: string;
  timestamp: string;
  session_status: 'completed' | 'exited_midway';
  correct_answers: number | null;
  wrong_answers: number | null;
  questions_attempted: number | null;
  total_questions: number;
  retry_count: number | null;
  hints_used: number | null;
  total_hints_embedded: number;
  time_spent_seconds: number | null;
  topic_completion_ratio: number | null;
}

interface QueuedPayload {
  payload: TelemetryPayload;
  attempts: number;
}

/** Read the retry queue from localStorage */
function getQueue(): QueuedPayload[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RETRY_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Save the retry queue to localStorage */
function saveQueue(queue: QueuedPayload[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(RETRY_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

/** Send a single payload to the API, returns true on success */
async function postPayload(payload: TelemetryPayload): Promise<boolean> {
  try {
    const res = await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Send telemetry with automatic retry.
 * On failure, queues the payload to localStorage for later retry.
 */
export async function sendTelemetry(payload: TelemetryPayload): Promise<void> {
  const success = await postPayload(payload);

  if (success) {
    console.log(`Telemetry sent: ${payload.session_status}`);
  } else {
    console.warn('Telemetry failed — queuing for retry.');
    const queue = getQueue();
    queue.push({ payload, attempts: 1 });
    saveQueue(queue);
  }
}

/**
 * Retry all queued payloads. Call this on app init / session start.
 * Payloads that exceed MAX_RETRIES are discarded.
 */
export async function retryQueuedPayloads(): Promise<void> {
  const queue = getQueue();
  if (queue.length === 0) return;

  console.log(`Retrying ${queue.length} queued telemetry payload(s)...`);
  const remaining: QueuedPayload[] = [];

  for (const item of queue) {
    // Small delay between retries to avoid hammering the server
    await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));

    const success = await postPayload(item.payload);
    if (success) {
      console.log(`Retry succeeded for session ${item.payload.session_id}`);
    } else {
      item.attempts += 1;
      if (item.attempts < MAX_RETRIES) {
        remaining.push(item);
        console.warn(`Retry ${item.attempts}/${MAX_RETRIES} failed for session ${item.payload.session_id}`);
      } else {
        console.error(`Dropping payload for session ${item.payload.session_id} after ${MAX_RETRIES} failures.`);
      }
    }
  }

  saveQueue(remaining);
}
