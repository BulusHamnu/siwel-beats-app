import { useEffect } from "react";
import useAuth from "../hooks/useAuth";
import { type UserProfile } from "../components/authProvider";

function ProfileDetailsRow({ children }) {
  return (
    <div className="row flex flex-row flex-wrap gap-2 justify-between items-center border-b border-white/20 py-5 md:px-5">
      {children}
    </div>
  );
}

//max-w-112.5 max-w-88
function SessionCard() {
  return (
    <div className="bg-[#04254D] rounded flex flex-col ">
      <div className="grid grid-cols-[1fr_2fr] gap-1 pt-3 px-4.5">
        <span className="text-left">
          <b>SectionId</b>
        </span>
        <span className="text-left">d07b7418-1594-4fd1-b45c-8033c208c8d0</span>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-1 py-3 px-4.5">
        <span className="text-left">
          <b>Device-Info</b>
        </span>
        <span className="text-left">Iphone XR, lagos nigeria</span>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-1 py-3 px-4.5">
        <span className="text-left">
          <b>Expires-At</b>
        </span>
        <span className="text-left">Thursday, 22 April 2026</span>
      </div>
      <button className="bg-red-700 p-2.5 rounded m-4 cursor-pointer">
        Remove
      </button>
    </div>
  );
}

/* Current Profile Page */
export default function Profile() {
  const { data } = useAuth();
  const user = data as UserProfile;

  useEffect(() => {
    console.log(user);
  }, [user]);

  return (
    <main className="mx-4 md:mx-10 mb-5 text-white">
      <h1 className="page-label text-left">Profile</h1>

      <section className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-3 mt-8">
        {/* Profile Info */}
        <div className="bg-[#09192C] p-5 md:p-15 ">
          <div className="flex flex-row flex-nowrap items-center justify-between max-md:p-4">
            <div className="size-17 md:size-22 rounded-full max-w-full overflow-hidden border border-white">
              <img
                className="object-cover w-full h-full"
                src={user.avatar || "/dp.jpeg"}
                alt={`${user.username} pfp.`}
              />
            </div>
            <button className="button-primary">Edit Profile</button>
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
            <ProfileDetailsRow>
              <span>
                <b>Password</b>
              </span>
              <button className="bg-[#574444] p-2 cursor-pointer">Reset</button>
            </ProfileDetailsRow>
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
                  <input
                    className="size-4 cursor-pointer"
                    type="checkbox"
                    name="commentAndLikes"
                    id="commentAndLikes"
                    checked={
                      user.notification.emailNotification.commentAndLikes
                    }
                  />
                </div>
                <div className="mt-3 flex flex-row flex-nowrap justify-between items-center">
                  <span>
                    <b>Orders</b>
                  </span>
                  <input
                    className="size-4 cursor-pointer"
                    type="checkbox"
                    name="orders"
                    id="orders"
                    checked={user.notification.emailNotification.orders}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Sessions */}
        <div className="bg-[#09192C] p-5 md:p-10">
          <h2 className="text-left">Sessions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 items-center justify-center mt-7 gap-2 ">
            <SessionCard />
            <SessionCard />
          </div>
        </div>
      </section>
    </main>
  );
}
