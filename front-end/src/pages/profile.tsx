import useAuth from "../hooks/useAuth";
import { type UserProfile } from "../components/authProvider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import { formatFullDate } from "../utils/function";
import toast from "react-hot-toast";
import { useState } from "react";
import axios from "axios";
import env from "../config/env";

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

function ProfileInfo({
  user,
  setIsEditing,
}: {
  user: UserProfile;
  setIsEditing: (value: boolean) => void;
}) {
  return (
    <div className="bg-[#09192C] p-5 md:p-15">
      <div className="flex flex-row flex-nowrap items-center justify-between max-md:p-4 max-w-112.5 mx-auto">
        <div className="size-17 md:size-22 rounded-full max-w-full overflow-hidden border border-white">
          <img
            className="object-cover w-full h-full"
            src={user.avatar || "/dp.jpeg"}
            alt={`${user.username} pfp.`}
          />
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="bg-[#4278B9] p-2.5 w-37 cursor-pointer"
        >
          Edit Profile
        </button>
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
          <span className="text-left">{user.bio || "No bio yet."}</span>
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
  );
}

export interface ProfileUpdates {
  username: string;
  firstName: string;
  lastName: string;
  gender: string;
  bio: string;
  notification: {
    emailNotification: {
      commentAndLikes: boolean;
      orders: boolean;
    };
  };
}

function ProfileInfoEdit({
  user,
  setIsEditing,
}: {
  user: UserProfile;
  setIsEditing: (value: boolean) => void;
}) {
  const { updateUserProfile } = useAuth();

  const [username, setUsername] = useState(user.username);
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setlastName] = useState(user.lastName);
  const [gender, setGender] = useState(user.gender);
  const [bio, setBio] = useState(user.bio);

  const [commentAndLikesEnabled, setCommentAndLikesEnabled] = useState(
    user.notification.emailNotification.commentAndLikes,
  );
  const [ordersEnabled, setOrdersEnabled] = useState(
    user.notification.emailNotification.orders,
  );

  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileUpdates) => {
      const res = await callApi<UserProfile>({
        endpoint: `/users/me`,
        method: "patch",
        body: data,
      });

      return res.data!;
    },
    onSuccess: (data: UserProfile) => {
      toast.success("Profile updated successfully!", {
        duration: 3000,
        id: "profile-updated",
        position: "top-center",
      });

      updateUserProfile(data);
      setIsEditing(false);
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "VALIDATION_ERROR": {
          const errorDetails = error?.response?.data?.error?.details;
          const firstMessage = Object.values(errorDetails ?? {})[0] as
            | string
            | undefined;

          toast.error(
            firstMessage ?? "Some of your profile details are not valid.",
            {
              duration: 5000,
              id: "profile-validation-error",
              position: "top-center",
            },
          );
          break;
        }

        default: {
          toast.error("An error occurred while updating your profile.", {
            duration: 5000,
            id: "profile-update-error",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  function updateProfile() {
    if (!username.trim()) {
      toast.error("Username cannot be empty.", {
        id: "profile-validation-error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    if (!firstName.trim()) {
      toast.error("First name cannot be empty.", {
        id: "profile-validation-error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    if (!lastName.trim()) {
      toast.error("Last name cannot be empty.", {
        id: "profile-validation-error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    if (!["male", "female", "not-specified"].includes(gender)) {
      toast.error("Gender must be male, female or not specified.", {
        id: "profile-validation-error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    const data: ProfileUpdates = {
      username,
      firstName,
      lastName,
      gender,
      bio,
      notification: {
        emailNotification: {
          commentAndLikes: commentAndLikesEnabled,
          orders: ordersEnabled,
        },
      },
    };

    updateProfileMutation.mutate(data);
  }

  const updateAvatarMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await axios.patch(
        `${env.BACKEND_URL}/api/v1/users/me/avatar`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        },
      );
      return data!;
    },
    onSuccess: (res: any) => {
      toast.success("Profile picture updated successfully!", {
        duration: 5000,
        id: "avatar-updated",
        position: "top-center",
      });

      setPreview(res?.data.url);
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "IMAGE_REQUIRED": {
          toast.error("An image is required to update your avatar.", {
            duration: 5000,
            id: "image-required",
            position: "top-center",
          });
          break;
        }

        case "IMAGE_SIZE_INVALID": {
          toast.error("Image size must not exceed 5 MB.", {
            duration: 5000,
            id: "avatar-size-invalid",
            position: "top-center",
          });
          break;
        }

        case "RATE_LIMIT_EXCEEDED": {
          toast.error("Too many attempts. Please try again in a few minutes.", {
            duration: 5000,
            id: "too-many-request",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "avatar-upload-error",
            position: "top-center",
          });
        }
      }
    },
  });

  const removeAvatarMutation = useMutation({
    mutationFn: async () => {
      const res = await callApi<null>({
        endpoint: `/users/me/avatar`,
        method: "delete",
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("Profile picture removed!", {
        duration: 5000,
        id: "avatar-removed",
        position: "top-center",
      });

      setPreview("/dp.jpeg");
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data.error.code;

      switch (errCode) {
        case "RATE_LIMIT_EXCEEDED": {
          toast.error("Too many attempts. Please try again in a few minutes.", {
            duration: 5000,
            id: "too-many-request",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again.", {
            duration: 5000,
            id: "avatar-upload-error",
            position: "top-center",
          });
        }
      }
    },
  });

  function updateUserAvatar() {
    const formData = new FormData();

    if (avatar) {
      formData.append("avatar", avatar);
      updateAvatarMutation.mutate(formData);
    } else {
      toast.error("Please select an image to upload.", {
        duration: 5000,
        id: "image-required",
        position: "top-center",
      });
    }
  }

  return (
    <div className="bg-[#09192C] p-5 md:p-15 relative">
      <div
        id="action-btns"
        className="w-fit absolute top-5 right-5 flex flex-row items-center gap-3"
      >
        <button
          onClick={() => setIsEditing(false)}
          className="rounded-md w-fit py-1.5 px-4 bg-red-600 text-xs md:text-sm cursor-pointer"
        >
          Cancel
        </button>
        <button
          disabled={updateProfileMutation.isPending}
          onClick={updateProfile}
          className="rounded-md w-fit py-1.5 px-4 bg-green-600 text-xs md:text-sm cursor-pointer disabled:cursor-not-allowed"
        >
          Update
        </button>
      </div>
      <div className="flex flex-row flex-nowrap items-center gap-5 mt-10 md:mt-5 max-md:p-4 max-w-112.5 mx-auto">
        <label className="relative size-17 rounded-full shadow-md md:size-22 max-w-full overflow-hidden border border-white cursor-pointer block">
          {!preview && !user.avatar && (
            <span className="absolute inset-0 flex items-center justify-center text-black font-bold">
              Pick
            </span>
          )}

          <img
            className="object-cover w-full h-full"
            src={preview || user.avatar || "/dp.jpeg"}
            alt={`${user.username} PFP.`}
          />

          <input
            type="file"
            name="avatar"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file) {
                setAvatar(file);
                setPreview(URL.createObjectURL(file));
              }
            }}
          />
        </label>

        <div
          id="avatar-action-btns"
          className="flex flex-row items-center gap-3"
        >
          <button
            disabled={removeAvatarMutation.isPending}
            onClick={() => removeAvatarMutation.mutate()}
            className="py-1.5 px-4 bg-red-600 w-fit text-sm cursor-pointer disabled:cursor-not-allowed"
          >
            Remove
          </button>
          <button
            disabled={updateAvatarMutation.isPending}
            onClick={updateUserAvatar}
            className="py-1.5 px-4 bg-green-600 w-fit text-sm cursor-pointer disabled:cursor-not-allowed"
          >
            Upload
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="column text-white mt-6 md:mt-10 px-5 max-w-112.5 mx-auto">
        <ProfileDetailsRow>
          <span>
            <b>UserName</b>
          </span>
          <input
            placeholder="Your username.."
            required
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            className="bg-white text-black p-2"
            type="text"
            value={username}
            id="username"
            name="username"
          />
        </ProfileDetailsRow>
        <ProfileDetailsRow>
          <span>
            <b>FirstName</b>
          </span>
          <input
            placeholder="Your firstname.."
            onChange={(e) => setFirstName(e.target.value)}
            className="bg-white text-black p-2"
            type="text"
            value={firstName}
            id="firstName"
            name="firstName"
          />
        </ProfileDetailsRow>
        <ProfileDetailsRow>
          <span>
            <b>LastName</b>
          </span>
          <input
            placeholder="Your lastname"
            onChange={(e) => setlastName(e.target.value)}
            className="bg-white text-black p-2"
            type="text"
            value={lastName}
            id="lastName"
            name="lastName"
          />
        </ProfileDetailsRow>
        <ProfileDetailsRow>
          <span>
            <b>Gender</b>
          </span>

          <select
            id="gender"
            name="gender"
            value={gender}
            className="border border-white p-2 cursor-pointer bg-white text-black"
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="not-specified">Not-specified</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </ProfileDetailsRow>
        <div className="row flex flex-col flex-nowrap items-start gap-4 border-b border-white/20 py-5 md:px-5">
          <span>
            <b>Bio</b>
          </span>

          <textarea
            placeholder="Tell them about u :)"
            onChange={(e) => setBio(e.target.value)}
            value={bio}
            name="bio"
            id="bio"
            className="bg-white text-black p-2 w-full"
          ></textarea>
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

              <div className="flex flex-row flex-nowrap gap-4 items-center">
                <span
                  className={
                    commentAndLikesEnabled ? "text-green-400" : "text-gray-400"
                  }
                >
                  {commentAndLikesEnabled ? "Enabled" : "Disabled"}
                </span>

                <input
                  checked={commentAndLikesEnabled}
                  className="size-5 cursor-pointer"
                  type="checkbox"
                  name="commentAndLikes"
                  id="commentAndLikes"
                  onChange={(e) => setCommentAndLikesEnabled(e.target.checked)}
                />
              </div>
            </div>
            <div className="mt-3 flex flex-row flex-nowrap justify-between items-center">
              <span>
                <b>Orders</b>
              </span>

              <div className="flex flex-row flex-nowrap gap-4 items-center">
                <span
                  className={ordersEnabled ? "text-green-400" : "text-gray-400"}
                >
                  {ordersEnabled ? "Enabled" : "Disabled"}
                </span>

                <input
                  checked={ordersEnabled}
                  className="size-5 cursor-pointer"
                  type="checkbox"
                  name="orders"
                  id="orders"
                  onChange={(e) => setOrdersEnabled(e.target.checked)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Profile() {
  const { data } = useAuth();
  const user = data as UserProfile;

  const [isEditing, setIsEditing] = useState(false);

  return (
    <main className="mx-4 md:mx-10 mb-5 text-white">
      <h1 className="page-label text-left">Profile</h1>

      <section className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-3 mt-8">
        {/* Profile Info */}
        {isEditing ? (
          <ProfileInfoEdit setIsEditing={setIsEditing} user={user} />
        ) : (
          <ProfileInfo user={user} setIsEditing={setIsEditing} />
        )}
        {/* Sessions */}
        <SessionSection />
      </section>
    </main>
  );
}
