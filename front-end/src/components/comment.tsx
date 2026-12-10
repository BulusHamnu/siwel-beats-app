import { ThumbsUp, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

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

export default function CommentItem({ comment }: { comment: Comment }) {
  const [showReplies, setShowReplies] = useState(false);

  return (
    <div>
      <div className="bg-[#6EACDA]/5 grid grid-cols-[50px_1fr] p-3 gap-4 text-white mb-2">
        <img
          className="rounded-full border border-white"
          src={comment.user.avatar}
          alt={`${comment.user.username} profile.`}
        />
        <div className="text-left">
          <small>{comment.user.username}</small>
          <p style={{ fontSize: "1.1rem" }}>{comment.content}</p>
          <div className="mt-3 flex flex-row flex-nowrap gap-4 items-center">
            <button className="cursor-pointer flex flex-row flex-nowrap gap-2 items-center">
              <ThumbsUp size={20} /> {comment.likes}
            </button>
            <button className="cursor-pointer">Reply</button>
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
            <CommentItem key={reply.id} comment={reply} />
          ))}
        </div>
      )}
    </div>
  );
}
