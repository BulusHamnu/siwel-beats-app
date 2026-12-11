import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ThumbsUp, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import callApi from "../lib/callApi";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";

export interface Comment {
  id: string;
  likes: number | string;
  content: string;
  user: {
    id: string;
    username: string;
    avatar: string;
  };
  parentId: string | null;
  createdAt: Date;
  replies: Comment[];
}

export interface CommentLikes {
  likesCount: number;
  likedBy: [
    {
      id: string;
      username: string;
      avatar: string;
    },
  ];
}

export default function CommentItem({
  comment,
  trackId,
}: {
  comment: Comment;
  trackId: string;
}) {
  const [showReplies, setShowReplies] = useState(false);
  const queryClient = useQueryClient();
  const { data: user } = useAuth();
  const [currentUserLiked, setCurrentUserLiked] = useState(false);

  const {
    // isLoading,
    data: commentLikes,
    // error,
  } = useQuery({
    queryKey: [trackId, "comments", comment.id, "likes"],
    queryFn: async () => {
      const res = await callApi<CommentLikes>({
        method: "get",
        endpoint: `/tracks/${trackId}/comments/${comment.id}/likes`,
        withAuth: false,
      });

      return res.data;
    },
  });

  useEffect(() => {
    if (commentLikes) {
      const likedBy = commentLikes.likedBy.map((user) => user.id);

      if (likedBy.includes(user?.id)) {
        (() => setCurrentUserLiked(true))();
      } else {
        (() => setCurrentUserLiked(false))();
      }
    }
  }, [commentLikes, user]);

  const deleteCommentMutation = useMutation({
    mutationFn: async () => {
      const res = await callApi<null>({
        endpoint: `/tracks/${trackId}/comments/${comment.id}`,
        method: "delete",
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("Comment deleted successfully!", {
        duration: 5000,
        id: "comment-deleted",
        position: "top-center",
      });

      queryClient.invalidateQueries({
        queryKey: ["track", trackId, "comments"],
      });
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "COMMENT_NOT_FOUND": {
          toast.error(
            "This comment could not be found. It may have already been deleted.",
            {
              duration: 5000,
              id: "comment-not-found",
              position: "top-center",
            },
          );
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "comment-delete-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  const likeCommentMutation = useMutation({
    mutationFn: async () => {
      const res = await callApi<null>({
        endpoint: `/tracks/${trackId}/comments/${comment.id}/likes`,
        method: "post",
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("You liked this comment.", {
        duration: 5000,
        id: "comment-liked",
        position: "top-center",
      });

      queryClient.invalidateQueries({
        queryKey: [trackId, "comments", comment.id, "likes"],
      });
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "COMMENT_NOT_FOUND": {
          toast.error(
            "This comment could not be found. It may have already been deleted.",
            {
              duration: 5000,
              id: "comment-not-found",
              position: "top-center",
            },
          );
          break;
        }

        case "AUTH_TOKEN_REQUIRED": {
          toast.error("Please log in to like this comment.", {
            duration: 5000,
            id: "comment-auth-required",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "comment-like-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  const unlikeCommentMutation = useMutation({
    mutationFn: async () => {
      const res = await callApi<null>({
        endpoint: `/tracks/${trackId}/comments/${comment.id}/likes`,
        method: "delete",
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("You removed your like.", {
        duration: 5000,
        id: "comment-unliked",
        position: "top-center",
      });

      queryClient.invalidateQueries({
        queryKey: [trackId, "comments", comment.id, "likes"],
      });
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "LIKE_NOT_FOUND": {
          toast.error("You haven't liked this comment.", {
            duration: 5000,
            id: "like-not-found",
            position: "top-center",
          });
          break;
        }

        case "COMMENT_NOT_FOUND": {
          toast.error(
            "This comment could not be found. It may have already been deleted.",
            {
              duration: 5000,
              id: "comment-not-found",
              position: "top-center",
            },
          );
          break;
        }

        case "AUTH_TOKEN_REQUIRED": {
          toast.error("Please log in to like this comment.", {
            duration: 5000,
            id: "comment-auth-required",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "comment-unlike-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  return (
    <div>
      <div className="bg-[#6EACDA]/5 grid grid-cols-[52px_1fr] p-3 gap-4 text-white mb-2">
        <div className="size-13 rounded-full max-w-full overflow-hidden border border-white">
          <img
            className="object-cover w-full h-full"
            src={comment.user.avatar || "/dp.jpeg"}
            alt={`${comment.user.username || "Anonymous user"} profile.`}
          />
        </div>

        <div className="text-left">
          <small>{comment.user.username}</small>
          <p style={{ fontSize: "1.1rem" }}>{comment.content}</p>
          <div className="mt-3 flex flex-row flex-nowrap gap-4 items-center">
            <button
              onClick={() => {
                if (currentUserLiked) {
                  unlikeCommentMutation.mutate();
                } else {
                  likeCommentMutation.mutate();
                }
              }}
              className="cursor-pointer flex flex-row flex-nowrap gap-2 items-center"
            >
              {currentUserLiked ? (
                <ThumbsUp fill="white" size={20} />
              ) : (
                <ThumbsUp size={20} />
              )}
              {commentLikes?.likesCount || 0}
            </button>
            <button className="cursor-pointer">Reply</button>

            {comment.user.id === user?.id ? (
              <button
                disabled={deleteCommentMutation.isPending}
                onClick={() => {
                  deleteCommentMutation.mutate();
                }}
                className="cursor-pointer disabled:cursor-not-allowed text-red-700"
              >
                {deleteCommentMutation.isPending ? "Deleting" : "Delete"}
              </button>
            ) : (
              ""
            )}
          </div>
          {/* SHow replies btn */}
          {comment.replies.length > 0 && (
            <button
              onClick={() => setShowReplies((prev) => !prev)}
              className="mt-3 cursor-pointer flex flex-row flex-nowrap gap-1 items-center text-sm"
            >
              {showReplies ? (
                <ChevronUp size={18} />
              ) : (
                <ChevronDown size={18} />
              )}
              {comment.replies.length}{" "}
              {comment.replies.length === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
      </div>
      {/* Comment Replies  */}
      {showReplies && (
        <div className="ml-5 md:ml-8 pl-2 md:pl-4 border-l border-white/20">
          {comment.replies.map((reply) => (
            <CommentItem trackId={trackId} key={reply.id} comment={reply} />
          ))}
        </div>
      )}
    </div>
  );
}
