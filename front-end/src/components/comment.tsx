import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ThumbsUp, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import callApi from "../lib/callApi";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import { useLocation, useNavigate } from "react-router-dom";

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

function removeComment(comments: Comment[], commentId: string): Comment[] {
  return comments
    .filter((comment) => comment.id !== commentId)
    .map((comment) => ({
      ...comment,
      replies: removeComment(comment.replies, commentId),
    }));
}

function updateComment(
  comments: Comment[],
  updatedComment: Comment,
): Comment[] {
  return comments.map((comment) =>
    comment.id === updatedComment.id
      ? updatedComment
      : {
          ...comment,
          replies: updateComment(comment.replies, updatedComment),
        },
  );
}

function addReply(
  comments: Comment[],
  parentId: string,
  reply: Comment,
): Comment[] {
  return comments.map((comment) =>
    comment.id === parentId
      ? {
          ...comment,
          replies: [...comment.replies, reply],
        }
      : {
          ...comment,
          replies: addReply(comment.replies, parentId, reply),
        },
  );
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
  const [isEditing, setIsEditing] = useState(false);
  const [editCommentContent, setEditCommentContent] = useState("");
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyContent, setReplyContent] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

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

  useEffect(() => {
    (() => setEditCommentContent(comment.content))();
  }, [comment.content]);

  const updateCommentMutation = useMutation({
    mutationFn: async (body) => {
      const res = await callApi<Comment>({
        endpoint: `/tracks/${trackId}/comments/${comment.id}`,
        method: "patch",
        body,
      });

      return res.data!;
    },
    onSuccess: (updatedComment: Comment) => {
      setIsEditing(false);

      toast.success("Your comment has been updated.", {
        duration: 5000,
        id: "comment-updated",
        position: "top-center",
      });

      queryClient.setQueryData<Comment[]>(
        ["track", trackId, "comments"],
        (oldComments) =>
          oldComments
            ? updateComment(oldComments, updatedComment)
            : oldComments,
      );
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
            id: "comment-update-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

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

      queryClient.setQueryData<Comment[]>(
        ["track", trackId, "comments"],
        (oldComments) =>
          oldComments ? removeComment(oldComments, comment.id) : oldComments,
      );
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
          toast.error("Please log in to perform this action.", {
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

  const replyToCommentMutation = useMutation({
    mutationFn: async (body) => {
      const res = await callApi<Comment>({
        endpoint: `/tracks/${trackId}/comments`,
        method: "post",
        body,
      });

      return res.data!;
    },
    onSuccess: (reply: Comment) => {
      toast.success("Your reply has been posted.", {
        duration: 5000,
        id: "reply-posted",
        position: "top-center",
      });

      setShowReplyBox(false);

      queryClient.setQueryData<Comment[]>(
        ["track", trackId, "comments"],
        (oldComments) =>
          oldComments
            ? addReply(oldComments, reply.parentId!, {
                ...reply,
                replies: [],
                user: {
                  id: user.id,
                  username: user.username,
                  avatar: user.avatar,
                },
              })
            : oldComments,
      );
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "VALIDATION_ERROR": {
          toast.error("Please write a reply before posting.", {
            duration: 5000,
            id: "reply-validation-error",
            position: "top-center",
          });
          break;
        }

        case "PARENT_COMMENT_NOT_FOUND": {
          toast.error(
            "The comment you're replying to could not be found. It may have been deleted.",
            {
              duration: 5000,
              id: "parent-comment-not-found",
              position: "top-center",
            },
          );
          break;
        }

        case "AUTH_TOKEN_REQUIRED": {
          toast.error("Please log in first to reply to this comment.", {
            duration: 5000,
            id: "reply-auth-required",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "comment-reply-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  if (isEditing) {
    return (
      <div className="mt-6 bg-[#6EACDA]/5 grid grid-cols-1 md:grid-cols-[2fr_1fr] p-3 gap-7 md:gap-4 text-white mb-2">
        <textarea
          onChange={(e) => setEditCommentContent(e.target.value)}
          value={editCommentContent}
          placeholder="What do you think bout this track?"
          className="h-30 md:h-full w-full focus:outline-none text-white border border-white/50 p-2"
        />
        <div className="flex flex-row flex-nowrap gap-2 items-center">
          <button
            onClick={() => {
              setIsEditing(false);
              setEditCommentContent(comment.content);
            }}
            className="w-full bg-blue-700 p-2 cursor-pointer transition-all ease-in rounded hover:bg-blue-800 h-12.5 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            disabled={updateCommentMutation.isPending}
            onClick={() => {
              const body: any = {
                content: editCommentContent,
              };

              updateCommentMutation.mutate(body);
            }}
            className="w-full bg-green-700 p-2 cursor-pointer transition-all ease-in rounded hover:bg-green-800 h-12.5 disabled:cursor-not-allowed"
          >
            {updateCommentMutation.isPending ? "Saving" : "Save"}
          </button>
        </div>
      </div>
    );
  } else {
    return (
      <div>
        <div className="bg-[#6EACDA]/5 grid grid-cols-[52px_1fr] p-3 gap-4 text-white mb-2">
          <div
            onClick={() => {
              if (user?.id === comment.user.id) {
                return;
              } else {
                navigate(`/users/${comment.user.id}`, {
                  state: { from: location },
                });
              }
            }}
            className={`size-13 rounded-full max-w-full overflow-hidden border border-white ${user?.id === comment.user.id ? "" : "cursor-pointer"}`}
          >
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
              {/* Like Button */}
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
              {/* Reply Button */}
              <button
                onClick={() => setShowReplyBox(true)}
                className="cursor-pointer"
              >
                Reply
              </button>

              {/* Edit Button */}
              {comment.user.id === user?.id ? (
                <button
                  // disabled={}
                  onClick={() => {
                    setIsEditing(true);
                  }}
                  className="cursor-pointer disabled:cursor-not-allowed"
                >
                  Edit
                </button>
              ) : (
                ""
              )}

              {/* Delete Button */}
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

        {showReplyBox && (
          <div className="md:ml-10 bg-[#6EACDA]/5 grid grid-cols-1 md:grid-cols-[2fr_1fr] p-3 gap-7 md:gap-4 text-white mb-2">
            <textarea
              onChange={(e) => setReplyContent(e.target.value)}
              value={replyContent}
              placeholder="Write a reply..."
              className="h-30 md:h-full w-full focus:outline-none text-white border border-white/50 p-2"
            />
            <div className="flex flex-row flex-nowrap gap-2 items-center">
              <button
                onClick={() => setShowReplyBox(false)}
                className="bg-blue-700 p-2 w-full cursor-pointer transition-all ease-in rounded hover:bg-blue-800 h-12.5 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                disabled={replyToCommentMutation.isPending}
                onClick={() => {
                  if (!replyContent) {
                    toast.error("Please write a reply before posting.", {
                      duration: 5000,
                      id: "reply-validation-error",
                      position: "top-center",
                    });
                    return;
                  }

                  const body: any = {
                    parentId: comment.id,
                    content: replyContent,
                  };

                  replyToCommentMutation.mutate(body);
                }}
                className="bg-green-700 p-2 w-full cursor-pointer transition-all ease-in rounded hover:bg-green-800 h-12.5 disabled:cursor-not-allowed"
              >
                {replyToCommentMutation.isPending ? "Posting" : "Reply"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
}
