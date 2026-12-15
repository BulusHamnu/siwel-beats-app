import useAuth from "../hooks/useAuth";
import { type UserProfile } from "../components/authProvider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import { formatFullDate } from "../utils/function";
import toast from "react-hot-toast";

interface Session {
  _id: string;
  userId: string;
  expiresAt: string;
  deviceInfo: string;
  lastUsed: string;
  createdAt: string;
  updatedAt: string;
  __v: 0;
}

/* Skeleton for session card */
export function SessionCardSkeleton() {
  return (
    <div className="animate-pulse bg-[#04254D] rounded flex flex-col">
      <div className="grid grid-cols-[1fr_2fr] gap-1 pt-3 px-4.5">
        <div className="h-5 w-3/4 bg-slate-700 rounded" />
        <div className="h-5 w-full bg-slate-700 rounded" />
      </div>

      <div className="grid grid-cols-[1fr_2fr] gap-1 py-3 px-4.5">
        <div className="h-5 w-2/3 bg-slate-700 rounded" />
        <div className="h-5 w-4/5 bg-slate-700 rounded" />
      </div>

      <div className="grid grid-cols-[1fr_2fr] gap-1 py-3 px-4.5">
        <div className="h-5 w-2/3 bg-slate-700 rounded" />
        <div className="h-5 w-3/5 bg-slate-700 rounded" />
      </div>

      <div className="h-11 bg-slate-700 rounded m-4" />
    </div>
  );
}

function SessionCard({ session }: { session: Session }) {
  const queryClient = useQueryClient();

  const removeSession = useMutation({
    mutationFn: async (body) => {
      const res = await callApi<Comment>({
        endpoint: `/users/me/sessions/${session._id}`,
        method: "delete",
        body,
      });

      return res.data!;
    },
    onSuccess: () => {
      toast.success("Session removed.", {
        id: "session-removed",
        duration: 3000,
        position: "top-center",
      });

      queryClient.invalidateQueries({
        queryKey: ["sessions"],
      });
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "SESSION_NOT_FOUND": {
          toast.error(
            "Could not remove session. It may have already been deleted.",
            {
              id: "session-not-found",
              duration: 5000,
              position: "top-center",
            },
          );

          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "session-removal-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  return (
    <div className="bg-[#04254D] rounded flex flex-col ">
      <div className="grid grid-cols-[1fr_2fr] gap-1 pt-3 px-4.5">
        <span className="text-left">
          <b>SectionId</b>
        </span>
        <span className="text-left">{session._id}</span>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-1 py-3 px-4.5">
        <span className="text-left">
          <b>Device-Info</b>
        </span>
        <span className="text-left">{session.deviceInfo}</span>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-1 py-3 px-4.5">
        <span className="text-left">
          <b>Expires-At</b>
        </span>
        <span className="text-left">{formatFullDate(session.expiresAt)}</span>
      </div>
      <button
        disabled={removeSession.isPending}
        onClick={() => {
          removeSession.mutate();
        }}
        className="bg-red-700 p-2.5 rounded m-4 cursor-pointer"
      >
        {removeSession.isPending ? "Removing" : "Remove"}
      </button>
    </div>
  );
}

function SessionSection() {
  const {
    isLoading,
    data: sessions,
    // error,
  } = useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const res = await callApi<Session[]>({
        method: "get",
        endpoint: `/users/me/sessions`,
        withAuth: true,
      });

      return res.data;
    },
  });

  return (
    <div className="bg-[#09192C] p-5 md:p-10 min-h-75">
      <h2 className="text-left">Sessions</h2>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 items-center justify-center mt-7 gap-2 ">
          {Array.from({ length: 3 }).map((_, index) => (
            <SessionCardSkeleton key={index} />
          ))}
        </div>
      ) : sessions && sessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 items-center justify-center mt-7 gap-2 ">
          {sessions.map((session) => (
            <SessionCard key={session._id} session={session} />
          ))}
        </div>
      ) : (
        <div className="p-5">
          <h3
            style={{ fontSize: "1.5rem", color: "rgba(255, 255, 255, 0.7)" }}
            className="text-left"
          >
            No session available.
          </h3>
        </div>
      )}
    </div>
  );
}

/* Current Profile Page */
function ProfileDetailsRow({ children }) {
  return (
    <div className="row flex flex-row flex-wrap gap-2 justify-between items-center border-b border-white/20 py-5 md:px-5">
      {children}
    </div>
  );
}

export default function Profile() {
  const { data } = useAuth();
  const user = data as UserProfile;

  return (
    <main className="mx-4 md:mx-10 mb-5 text-white">
      <h1 className="page-label text-left">Profile</h1>

      <section className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-3 mt-8">
        {/* Profile Info */}
        <div className="bg-[#09192C] p-5 md:p-15">
          <div className="flex flex-row flex-nowrap items-center justify-between max-md:p-4 max-w-112.5 mx-auto">
            <div className="size-17 md:size-22 rounded-full max-w-full overflow-hidden border border-white">
              <img
                className="object-cover w-full h-full"
                src={user.avatar || "/dp.jpeg"}
                alt={`${user.username} pfp.`}
              />
            </div>
            <button className="button-primary w-37">Edit Profile</button>
          </div>

          {/* Details */}
          <div className="column text-white mt-6 md:mt-10 px-5 max-w-112.5 mx-auto">
            <ProfileDetailsRow>
              <span>
                <b>UserName</b>
              </span>
              <span>{user.username}</span>
            </ProfileDetailsRow>
            <ProfileDetailsRow>
              <span>
                <b>FullName</b>
              </span>
              <span>{user.firstName + " " + user.lastName}</span>
            </ProfileDetailsRow>
            <ProfileDetailsRow>
              <span>
                <b>Email</b>
              </span>
              <span>{user.email}</span>
              <span
                className={`${user.isVerified ? "text-green-500" : "text-red-500"}`}
              >
                {user.isVerified ? "Verified" : "Unverify"}
              </span>
            </ProfileDetailsRow>
            {/* <ProfileDetailsRow>
              <span>
                <b>Password</b>
              </span>
              <button className="bg-[#574444] p-2 cursor-pointer">Reset</button>
            </ProfileDetailsRow> */}
            <ProfileDetailsRow>
              <span>
                <b>Gender</b>
              </span>
              <span>{user.gender || "Prefer not to say"}</span>
            </ProfileDetailsRow>
            <div className="row flex flex-col flex-nowrap items-start gap-4 border-b border-white/20 py-5 md:px-5">
              <span>
                <b>Bio</b>
              </span>
              <span>{user.bio || "No bio yet."}</span>
            </div>

            {/* Notification Setting*/}
            <div className="row flex flex-col flex-nowrap items-start gap-2 border-b border-white/20 py-5 md:px-5">
              <h2 style={{ marginTop: "1.5rem" }}>Notification Setting</h2>
              <div className="w-full">
                <h3 className="text-left">Email Notification</h3>
                <div className="mt-3 flex flex-row flex-nowrap justify-between items-center">
                  <span>
                    <b>Likes & Comments</b>
                  </span>
                  <span
                    className={
                      user.notification.emailNotification.commentAndLikes
                        ? "text-green-400"
                        : "text-gray-400"
                    }
                  >
                    {user.notification.emailNotification.commentAndLikes
                      ? "Enabled"
                      : "Disabled"}
                  </span>
                </div>
                <div className="mt-3 flex flex-row flex-nowrap justify-between items-center">
                  <span>
                    <b>Orders</b>
                  </span>

                  <span
                    className={
                      user.notification.emailNotification.orders
                        ? "text-green-400"
                        : "text-gray-400"
                    }
                  >
                    {user.notification.emailNotification.orders
                      ? "Enabled"
                      : "Disabled"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Sessions */}
        <SessionSection />
      </section>
    </main>
  );
}
