import { MoonLoader } from "react-spinners";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import toast from "react-hot-toast";

/* Oauth Callback Page */
const OauthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const accessToken = searchParams.get("access_token");

  useEffect(() => {
    if (error) {
      switch (error) {
        case "user_already_exists": {
          toast.error(
            "An account with this email already exists. Please sign in with your email and password instead.",
            {
              duration: 5000,
              id: "oauth-user-exists-error",
              position: "top-center",
            },
          );

          navigate("/auth/login");
          break;
        }

        case "user_not_found": {
          toast.error(
            "We couldn't find an account with this email. Please sign up first.",
            {
              duration: 5000,
              id: "oauth-user-not-found-error",
              position: "top-center",
            },
          );

          navigate("/auth/signup");
          break;
        }

        case "google_not_linked": {
          toast.error(
            "This account isn't linked to Google. Please sign in with your email and password.",
            {
              duration: 5000,
              id: "oauth-google-not-linked-error",
              position: "top-center",
            },
          );

          navigate("/auth/login");
          break;
        }

        default: {
          if (state === "login") {
            toast.error(
              "Something went wrong while signing in with Google. Please try again.",
              {
                duration: 5000,
                id: "oauth-unknown-error",
                position: "top-center",
              },
            );

            navigate("/auth/login");
          } else {
            if (state === "signup") {
              toast.error(
                "Something went wrong while signing up with Google. Please try again.",
                {
                  duration: 5000,
                  id: "oauth-unknown-error",
                  position: "top-center",
                },
              );

              navigate("/auth/signup");
            }
          }

          break;
        }
      }
    } else {
      if (accessToken) localStorage.setItem("accessToken", accessToken);
      navigate("/");
    }
  }, [error, state, navigate, accessToken]);

  return (
    <main
      style={{ paddingTop: "0px", paddingBottom: "10rem" }}
      className="text-white p-2.5 grid place-items-center"
    >
      <MoonLoader size={35} color="#ffffff" />
    </main>
  );
};

export default OauthCallback;
