export interface AdaptedSessionPayload {
  live_session_id: string | number | null;
  session_id: string | number | null;
  room_name: string | null;
  jaas_room_name: string | null;
  room_url: string | null;
  student_meeting_link: string | null;
  teacher_meeting_link: string | null;
  token: string | null;
  jwt: string | null;
  domain: string;
  subject: string;
  whiteboard_link: string | null;
  whiteboard: unknown;
  is_preview: boolean;
  preview_seconds: number | undefined;
  raw: Record<string, unknown>;
}

export interface ConferencingExtra {
  title?: string;
  description?: string;
  [key: string]: unknown;
}

export interface WhiteboardSnapshot {
  snapshot?: unknown;
  [key: string]: unknown;
}

export interface JitsiMeetingProps {
  roomName: string;
  jwtToken?: string;
  domain?: string;
  displayName?: string;
  subject?: string;
  onReadyToClose?: () => void;
  onMeetingEnd?: () => void;
  className?: string;
}
