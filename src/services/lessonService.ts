import axios from "axios";
import { FHOST } from "@/lib/authHelpers";
import type { VideoComment, VideoReply } from "@/types/lessons";

const apiBaseUrl = `${FHOST}/lessons/api`;

// Fetch comments for a video
export const fetchComments = async (
  video_id: string | number,
): Promise<VideoComment[]> => {
  try {
    const response = await axios.get<VideoComment[]>(
      `${apiBaseUrl}/comments/${video_id}`,
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching comments:", error);
    throw error;
  }
};

// Add a new comment to a video
export const addComment = async (
  video_id: string | number,
  user_id: string | number,
  text: string,
): Promise<VideoComment> => {
  try {
    const response = await axios.post<VideoComment>(
      `${apiBaseUrl}/comments/${video_id}`,
      { text, user_id },
    );
    return response.data;
  } catch (error) {
    console.error("Error adding comment:", error);
    throw error;
  }
};

// Like a comment
export const likeComment = async (
  comment_id: string | number,
): Promise<unknown> => {
  try {
    const response = await axios.post(
      `${apiBaseUrl}/comments/like/${comment_id}`,
    );
    return response.data;
  } catch (error) {
    console.error("Error liking comment:", error);
    throw error;
  }
};

// Add a reply to a comment
export const addReply = async (
  comment_id: string | number,
  user_id: string | number,
  text: string,
): Promise<VideoReply> => {
  try {
    const response = await axios.post<VideoReply>(
      `${apiBaseUrl}/replies/${comment_id}`,
      { text, user_id },
    );
    return response.data;
  } catch (error) {
    console.error("Error adding reply:", error);
    throw error;
  }
};

// Like a reply to a comment
export const likeReply = async (
  reply_id: string | number,
  user_id: string | number,
  comment_id: string | number,
): Promise<unknown> => {
  try {
    const response = await axios.post(
      `${apiBaseUrl}/replies/like/${reply_id}/${user_id}`,
      { comment_id },
    );
    return response.data;
  } catch (error) {
    console.error("Error liking reply:", error);
    throw error;
  }
};

// Rate a video
export const rateVideo = async (
  video_id: string | number,
  user_id: string | number,
  rating: number,
): Promise<unknown> => {
  try {
    const response = await axios.post(
      `${apiBaseUrl}/ratings/${video_id}/${user_id}`,
      { rating },
    );
    return response.data;
  } catch (error) {
    console.error("Error rating video:", error);
    throw error;
  }
};

export const fetchRating = async (
  videoId: string | number,
  userId: string | number,
): Promise<number | null> => {
  try {
    const response = await axios.get<{ rating: number }>(
      `${apiBaseUrl}/ratings/${videoId}/${userId}`,
    );
    return response.data.rating;
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      return null;
    } else {
      console.error("Error fetching rating:", error);
      throw error;
    }
  }
};

// Report content (video or comment)
export const reportContent = async (
  video_id: string | number,
  user_id: string | number,
  content: string,
): Promise<unknown> => {
  try {
    const response = await axios.post(
      `${apiBaseUrl}/reports/${video_id}/${user_id}`,
      { content },
    );
    return response.data;
  } catch (error) {
    console.error("Error reporting content:", error);
    throw error;
  }
};

export const lessonService = {
  fetchComments,
  addComment,
  likeComment,
  addReply,
  likeReply,
  rateVideo,
  fetchRating,
  reportContent,
};

export default lessonService;
