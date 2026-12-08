/* Auto-generated from JSON Schema - DO NOT EDIT */

/**
 * Major milestones in book reading (started, completed)
 */
export type BookLifecycleEvent = EventEnvelope & {
  type?: 'book_lifecycle';
  payload?: {
    /**
     * Lifecycle action
     */
    action: 'started' | 'completed';
    /**
     * What triggered this action
     */
    trigger: string;
    /**
     * Total active reading time
     */
    total_active_reading_time_seconds: number;
    /**
     * Book completion percentage
     */
    completion_percentage: number;
    /**
     * Number of chapters started
     */
    chapters_started: number;
    /**
     * Number of chapters completed
     */
    chapters_completed: number;
    origin?: ReadingOrigin;
  };
  [k: string]: unknown;
};
/**
 * When the event occurred (client time)
 */
export type ISO8601DateTime = string;
/**
 * Decentralized Identifier for Book Manifest entities using did:web method
 */
export type BookManifestDID = string;
/**
 * Semantic versioning string (major.minor.patch)
 */
export type SemanticVersion = string;
/**
 * Optional. The first-touch origin stored for this book on the device: the slug from the link that first opened the book, kept for at most 90 days and forgotten on opt-out (spec 5.6). Absent when none was stored, it expired, or the reader opted out. Never a URL, referrer or free text.
 */
export type ReadingOrigin = string;

/**
 * Common structure of every event except `shared_entry`, which has its own envelope without identity (envelope-anonymous.json). `reader_id` is a pseudonymous, random reader id (never derived from the device, deleted on opt-out); it is used only to count distinct readers for aggregation thresholds and is never shown to authors.
 */
export interface EventEnvelope {
  /**
   * Unique event identifier
   */
  id: string;
  timestamp: ISO8601DateTime;
  /**
   * Event type
   */
  type:
    | 'heartbeat'
    | 'chapter_transition'
    | 'book_lifecycle'
    | 'interaction'
    | 'app_lifecycle'
    | 'reread'
    | 'companion_open'
    | 'recap_view'
    | 'spoiler_warning'
    | 'access_gate';
  /**
   * Groups events from one reading session
   */
  session_id: string;
  context: {
    reader_id: BookManifestDID;
    book_id: BookManifestDID;
    manifest_id: BookManifestDID;
    manifest_version: SemanticVersion;
    chapter_id: BookManifestDID;
    chapter_version: SemanticVersion;
    device_type: 'mobile' | 'tablet' | 'desktop';
    app_id: string;
    app_version: SemanticVersion;
  };
  /**
   * Event-specific data
   */
  payload: {
    [k: string]: unknown;
  };
}
