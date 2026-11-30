export interface VideoComment {
  id: string | number;
  video_id?: string | number;
  user_id?: string | number;
  text: string;
  created_at?: string;
  likes?: number;
  replies?: VideoReply[];
  [key: string]: unknown;
}

export interface VideoReply {
  id: string | number;
  comment_id?: string | number;
  user_id?: string | number;
  text: string;
  created_at?: string;
  likes?: number;
  [key: string]: unknown;
}

export interface VideoRating {
  video_id: string | number;
  user_id: string | number;
  rating: number;
}
