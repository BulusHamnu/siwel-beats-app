import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { User2, Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { NavLink, useLocation, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import useGoogleAuth from "../hooks/useGoogleAuth";
import OTPInput from "../components/OTPInput";
import EmailVerificationModal from "../components/emailVerificationModal";

function TabBtns({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (value: string) => void;
}) {
  return (
    <div className="bg-[rgba(2,21,38,0.7)] max-w-175 mx-auto rounded-md grid grid-cols-2 items-center gap-2 p-1.5">
      <motion.button
        whileHover={{
          opacity: 0.8,
          transition: { duration: 0.3 },
        }}
        transition={{ duration: 0.5 }}
        className={`${activeTab === "signup" ? "bg-[rgba(46,109,155,0.7)]" : ""} cursor-pointer p-2 max-w-full rounded-md`}
        onClick={() => setActiveTab("signup")}
      >
        Sign Up
      </motion.button>
      <motion.button
        whileHover={{
          opacity: 0.8,
          transition: { duration: 0.3 },
        }}
        transition={{ duration: 0.5 }}
        className={`${activeTab === "login" ? "bg-[rgba(46,109,155,0.7)]" : ""} cursor-pointer p-2 max-w-full rounded-md`}
        onClick={() => setActiveTab("login")}
      >
        Login
      </motion.button>
    </div>
  );
}

function SignupPanel() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const signupMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<null>({
        endpoint: "/auth/register",
        method: "post",
        body: data,
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success(
        "Account created! Check your email for the verification code, gang.",
        {
          duration: 3000,
          id: "user-created",
          position: "top-center",
        },
      );

      formRef.current?.reset();
      setShowModal(true);
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data?.error?.code;
      switch (errCode) {
        case "VALIDATION_ERROR": {
          const errorDetails = error?.response?.data?.error?.details;

          formRef.current?.querySelectorAll("input").forEach((input) => {
            const fieldError = errorDetails?.[input.name];

            if (fieldError) {
              input.setCustomValidity(fieldError);
            } else {
              input.setCustomValidity("");
            }
          });

          formRef.current?.reportValidity();

          toast.error(
            "Hey, please fill out the form and make sure all fields are valid.",
            {
              duration: 3000,
              id: "validation-error",
              position: "top-center",
            },
          );
          break;
        }

        case "USER_ALREADY_EXISTS": {
          toast.error("User already exists. Please log in instead.", {
            duration: 3000,
            id: "user-exists",
            position: "top-center",
          });
          break;
        }

        case "RATE_LIMIT_EXCEEDED": {
          toast.error("Too many attempts. Please try again in a few minutes.", {
            duration: 3000,
            id: "too-many-request",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again in a moment.", {
            duration: 3000,
            id: "message-failed",
            position: "top-center",
          });
          break;
        }
      }
    },
  });

  /* Google SignUp Oauth */
  const { isLoading, data, errCode, getOauthUrl } = useGoogleAuth();

  useEffect(() => {
    if (data && data?.url) {
      window.location.href = data?.url;
    }
  }, [data]);

  useEffect(() => {
    switch (errCode) {
      case "VALIDATION_ERROR": {
        toast.error("We couldn't start Google sign-up. Please try again.", {
          duration: 5000,
          id: "oauth-validation-error",
          position: "top-center",
        });
        break;
      }
    }
  }, [errCode]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="pb-5 px-2 md:px-3"
    >
      {showModal && (
        <EmailVerificationModal
          email={userEmail}
          onClose={() => setShowModal(false)}
        />
      )}
      <form
        onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
        onSubmit={(e) => {
          e.preventDefault();

          const formData = new FormData(e.currentTarget);
          const data: any = {};
          formData.forEach((value, key) => {
            data[key] = value;
          });

          setUserEmail(data.email);
          signupMutation.mutate(data);
        }}
        ref={formRef}
        id="signup-panel"
        className="mt-5 flex flex-nowrap flex-col gap-6 justify-center"
      >
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center items-left w-full">
            <label
              htmlFor="firstname"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <User2 /> First Name
            </label>
            <input
              required
              id="firstname"
              name="firstName"
              type="text"
              placeholder="Your First Name.."
              className="rounded-sm h-12"
            />
          </div>
          <div className="flex flex-col flex-nowrap gap-3 justify-center items-left w-full">
            <label
              htmlFor="lastname"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <User2 /> Last Name
            </label>
            <input
              required
              id="lastname"
              name="lastName"
              type="text"
              placeholder="Your Last Name.."
              className="rounded-sm h-12"
            />
          </div>
        </div>
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center w-full">
            <label
              htmlFor="username"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <User2 />
              Username
            </label>
            <input
              required
              id="username"
              name="username"
              type="text"
              placeholder="Your Username.."
              className="rounded-sm h-12"
            />
          </div>
        </div>
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center w-full">
            <label
              htmlFor="email"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <Mail /> Email
            </label>
            <input
              required
              id="email"
              name="email"
              type="email"
              placeholder="Your Email.."
              className="rounded-sm h-12"
            />
          </div>
        </div>
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center w-full">
            <label
              htmlFor="password"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <LockKeyhole /> Password
            </label>
            <div className="relative w-full">
              <input
                type={showPassword ? "text" : "password"}
                required
                id="password"
                name="password"
                placeholder="Password.."
                className="rounded-sm h-12 pr-10 w-full"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff color="black" size={20} />
                ) : (
                  <Eye color="black" size={20} />
                )}
              </button>
            </div>
          </div>
        </div>
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center w-full">
            <label
              htmlFor="confirm-password"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <LockKeyhole />
              Confirm Password
            </label>
            <div className="relative w-full">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                id="confirm-password"
                name="confirmPassword"
                placeholder="Confirm password.."
                className="rounded-sm h-12 pr-10 w-full"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff color="black" size={20} />
                ) : (
                  <Eye color="black" size={20} />
                )}
              </button>
            </div>
          </div>
        </div>
        <button
          disabled={signupMutation.isPending}
          type="submit"
          className="button-primary text-xl w-full h-14"
        >
          {signupMutation.isPending ? "Signing up.." : "Sign Up"}
        </button>
      </form>
      <button
        disabled={isLoading}
        onClick={() => {
          getOauthUrl("signup");
        }}
        className="mt-4 button-primary text-xl w-full h-14 flex flex-row flex-nowrap gap-2 items-center justify-center"
      >
        <FcGoogle size={26} /> Sign Up With Google
      </button>
    </motion.div>
  );
}

function LoginPanel() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, errCode, status, action } = useAuth();
  const formRef = useRef<HTMLFormElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLoginSubmision(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const data = new FormData(e.target);

    await login({
      email: data.get("email"),
      password: data.get("password"),
    });
  }

  /* Google SignIn Oauth */
  const {
    isLoading: gettingOauthUrl,
    data,
    errCode: OauthErrCode,
    getOauthUrl,
  } = useGoogleAuth();

  useEffect(() => {
    if (data && data?.url) {
      window.location.href = data?.url;
    }
  }, [data]);

  useEffect(() => {
    switch (OauthErrCode) {
      case "VALIDATION_ERROR": {
        toast.error("We couldn't start Google sign-in. Please try again.", {
          duration: 5000,
          id: "oauth-validation-error",
          position: "top-center",
        });
        break;
      }
    }
  }, [OauthErrCode]);

  useEffect(() => {
    if (status === "success" && action === "login") {
      toast.success("You're in, gang! Welcome back.", {
        duration: 3000,
        id: "login-succesfully",
        position: "top-center",
      });

      formRef.current?.reset();

      const from = location.state?.from
        ? location.state.from.pathname + location.state.from.search
        : "/";
      navigate(from, { replace: true });
      //
    } else if (status === "failed" && action === "login") {
      switch (errCode) {
        case "INCORRECT_PASSWORD": {
          toast.error("Hmm, that password doesn't match. Want to try again?", {
            duration: 3000,
            id: "incorrect-password",
            position: "top-center",
          });
          break;
        }

        case "USER_NOT_FOUND": {
          toast.error("Invalid email or password. Please try again.", {
            duration: 3000,
            id: "user-not-found",
            position: "top-center",
          });
          break;
        }

        case "RATE_LIMIT_EXCEEDED": {
          toast.error("Too many attempts. Please try again in a few minutes.", {
            duration: 3000,
            id: "too-many-request",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error("Something went wrong. Please try again in a moment.", {
            duration: 3000,
            id: "login-failed",
            position: "top-center",
          });
          break;
        }
      }
    }
  }, [errCode, status, action, navigate, location]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="pb-5 px-2 md:px-3"
    >
      <form
        ref={formRef}
        onSubmit={async (e) => {
          await handleLoginSubmision(e);
        }}
        id="login-panel"
        className="mt-5 flex flex-nowrap flex-col gap-6 justify-center"
      >
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center w-full">
            <label
              htmlFor="email"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <Mail /> Email
            </label>
            <input
              required
              id="email"
              name="email"
              type="email"
              placeholder="Email.."
              className="rounded-sm h-12"
            />
          </div>
        </div>
        <div className="row-group flex flex-col flex-nowrap gap-5 md:flex-row ">
          <div className="flex flex-col flex-nowrap gap-3 justify-center w-full">
            <label
              htmlFor="password"
              className="flex flex-row flex-nowrap gap-4 items-center"
            >
              <LockKeyhole /> Password
            </label>

            <div className="relative w-full">
              <input
                type={showPassword ? "text" : "password"}
                required
                id="password"
                name="password"
                placeholder="Password.."
                className="rounded-sm h-12 pr-10 w-full"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff color="black" size={20} />
                ) : (
                  <Eye color="black" size={20} />
                )}
              </button>
            </div>
          </div>
        </div>
        <button
          disabled={isLoading && action === "login"}
          type="submit"
          className="button-primary text-xl w-full h-14"
        >
          {isLoading && action === "login" ? "Logging.." : "Login"}
        </button>
      </form>
      <button
        disabled={gettingOauthUrl}
        onClick={() => {
          getOauthUrl("login");
        }}
        className="mt-4 button-primary text-xl w-full h-14 flex flex-row flex-nowrap gap-2 items-center justify-center"
      >
        <FcGoogle size={26} /> Login With Google
      </button>
      <span className="text-right mt-5 block">
        <p className="whitespace-nowrap">
          Forgotten your password?
          <NavLink
            className="text-blue-500 underline ml-1"
            to="/auth/forgot-password"
          >
            Reset it here.
          </NavLink>
        </p>
      </span>
    </motion.div>
  );
}

function ForgetPasswordPanel() {
  const forgetPasswordFormRef = useRef<HTMLFormElement | null>(null);
  const newPasswordFormRef = useRef<HTMLFormElement | null>(null);
  const [activeTab, setActiveTab] = useState("reset-tab");
  const userEmail = useRef<string>("");
  const resetToken = useRef<string>("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const forgetPasswordMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<null>({
        endpoint: "/auth/forget-password",
        method: "post",
        body: data,
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("A password reset code has been sent to your email.", {
        duration: 5000,
        id: "reset-password-otp-sent",
        position: "top-center",
      });

      forgetPasswordFormRef.current?.reset();
      setActiveTab("otp-tab");
    },
    onError: (error: any) => {
      const errCode: string = error.response.data.error.code;

      switch (errCode) {
        case "USER_NOT_FOUND": {
          toast.error(
            "We couldn't find an account with this email. Please check the address and try again.",
            {
              duration: 5000,
              id: "reset-password-user-not-found-error",
              position: "top-center",
            },
          );
          break;
        }

        case "VALIDATION_ERROR": {
          toast.error("Please enter a valid email address and try again.", {
            duration: 5000,
            id: "reset-password-validation-error",
            position: "top-center",
          });
          break;
        }

        default: {
          toast.error(
            "Something went wrong while sending the reset code. Please try again.",
            {
              duration: 5000,
              id: "reset-password-unknown-error",
              position: "top-center",
            },
          );
          break;
        }
      }
    },
  });

  const verifyOTPMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<null>({
        endpoint: "/auth/verify-password-otp-code",
        method: "post",
        body: data,
      });

      return res.data;
    },
    onSuccess: (data: any) => {
      toast.success("Code verified successfully.", {
        duration: 5000,
        id: "reset-password-otp-verified",
        position: "top-center",
      });

      resetToken.current = data.resetToken;
      setActiveTab("new-password-tab");
    },
    onError: (error: any) => {
      const errCode: string = error.response.data.error.code;

      switch (errCode) {
        case "RESET_OTP_INVALID": {
          toast.error(
            "That code is incorrect. Please check it and try again.",
            {
              duration: 5000,
              id: "reset-password-otp-invalid-error",
              position: "top-center",
            },
          );
          break;
        }

        case "RESET_OTP_EXPIRED": {
          toast.error("This code has expired. Please request a new one.", {
            duration: 5000,
            id: "reset-password-otp-expired-error",
            position: "top-center",
          });
          break;
        }

        case "USER_NOT_FOUND": {
          toast.error(
            "We couldn't find an account for this request. Please start the password reset again.",
            {
              duration: 5000,
              id: "reset-password-otp-user-not-found-error",
              position: "top-center",
            },
          );
          break;
        }

        default: {
          toast.error(
            "Something went wrong while verifying the code. Please try again.",
            {
              duration: 5000,
              id: "reset-password-otp-unknown-error",
              position: "top-center",
            },
          );
          break;
        }
      }
    },
  });

  const newPasswordMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<null>({
        endpoint: "/auth/reset-password",
        method: "post",
        body: data,
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success(
        "Your password has been reset successfully. You can now sign in.",
        {
          duration: 5000,
          id: "reset-password-success",
          position: "top-center",
        },
      );

      newPasswordFormRef.current?.reset();
      navigate("/auth/login");
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data?.error.code;

      switch (errCode) {
        case "VALIDATION_ERROR": {
          const errorDetails = error?.response?.data?.error?.details;

          newPasswordFormRef.current
            ?.querySelectorAll("input")
            .forEach((input) => {
              const fieldError = errorDetails?.[input.name];

              if (fieldError) {
                input.setCustomValidity(fieldError);
              } else {
                input.setCustomValidity("");
              }
            });

          newPasswordFormRef.current?.reportValidity();

          toast.error(
            "Your password must include at least one uppercase letter, one number, and one symbol.",
            {
              duration: 5000,
              id: "reset-password-validation-error",
              position: "top-center",
            },
          );
          break;
        }

        case "USER_NOT_FOUND": {
          toast.error(
            "We couldn't find an account for this request. Please start the password reset again.",
            {
              duration: 5000,
              id: "reset-password-otp-user-not-found-error",
              position: "top-center",
            },
          );
          break;
        }

        default: {
          toast.error("We couldn't reset your password. Please try again.", {
            duration: 5000,
            id: "reset-password-error",
            position: "top-center",
          });

          navigate("/auth/forget-password");
          break;
        }
      }
    },
  });

  if (activeTab === "otp-tab") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-white p-2.5"
      >
        <h2>Please check your email for the OTP</h2>
        <div className="w-full mt-10 flex flex-col gap-7 max-w-100 mx-auto">
          <OTPInput onChange={setOtp} />
          <button
            style={{ color: "white", fontSize: "1.1rem" }}
            disabled={otp.length !== 6 || verifyOTPMutation.isPending}
            className="button-primary w-full h-14"
            onClick={() => {
              const body: any = {
                email: userEmail.current,
                code: otp,
              };

              verifyOTPMutation.mutate(body);
            }}
          >
            {verifyOTPMutation.isPending ? "Verifying OTP.." : "Verify OTP"}
          </button>
        </div>
      </motion.div>
    );
  } else if (activeTab === "new-password-tab") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-white p-2.5"
      >
        <h2>Create New Password</h2>
        <form
          ref={newPasswordFormRef}
          action="POST"
          className="w-full mt-10 flex flex-col gap-7"
          onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}
          onSubmit={(e) => {
            e.preventDefault();

            const formData = new FormData(e.currentTarget);
            const password = formData.get("password") as string;
            const confirmPassword = formData.get("confirmPassword") as string;

            if (password !== confirmPassword) {
              toast.error(
                "Passwords do not match. Please check both fields and try again.",
                {
                  duration: 5000,
                  id: "reset-password-mismatch-error",
                  position: "top-center",
                },
              );

              return;
            }

            const body: any = {
              email: userEmail.current,
              password: password.trim(),
              confirmPassword: confirmPassword.trim(),
              resetToken: resetToken.current,
            };

            newPasswordMutation.mutate(body);
          }}
        >
          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              required
              id="password"
              name="password"
              placeholder="Password.."
              className="rounded-sm h-12 pr-10 w-full"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff color="black" size={20} />
              ) : (
                <Eye color="black" size={20} />
              )}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative w-full">
            <input
              type={showConfirmPassword ? "text" : "password"}
              required
              id="confirm-password"
              name="confirmPassword"
              placeholder="Confirm password.."
              className="rounded-sm h-12 pr-10 w-full"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff color="black" size={20} />
              ) : (
                <Eye color="black" size={20} />
              )}
            </button>
          </div>
          <input
            style={{ color: "white", fontSize: "1.1rem" }}
            disabled={newPasswordMutation.isPending}
            type="submit"
            value="Reset My Password"
            className="button-primary w-full h-14"
          />
        </form>
      </motion.div>
    );
  } else {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-white p-2.5"
      >
        <h2>Please enter the email you use to create your account</h2>
        <form
          ref={forgetPasswordFormRef}
          action="POST"
          className="w-full mt-10 flex flex-col gap-7"
          onSubmit={(e) => {
            e.preventDefault();

            const formData = new FormData(e.currentTarget);
            const email = formData.get("email") as string;
            userEmail.current = email;

            const body: any = {
              email,
            };

            forgetPasswordMutation.mutate(body);
          }}
        >
          <input
            autoFocus
            className="min-w-full rounded h-13"
            type="email"
            name="email"
            id="email"
            placeholder="Enter the email you signed up with"
            required
          />
          <input
            style={{ color: "white", fontSize: "1.1rem" }}
            disabled={forgetPasswordMutation.isPending}
            type="submit"
            value="Reset Password"
            className="button-primary w-full h-14"
          />
        </form>
        <div className="flex flex-row flex-nowrap justify-end gap-4 mt-8">
          <NavLink className="text-white underline ml-1" to="/auth/signup">
            Sign Up
          </NavLink>
          <NavLink className="text-white underline ml-1" to="/auth/login">
            Login
          </NavLink>
        </div>
      </motion.div>
    );
  }
}

/* Auth page */
function AuthPageFrame({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();

  return (
    <main style={{ paddingTop: "20px" }} className="text-white p-2.5">
      <button
        onClick={() => navigate("/")}
        className="fixed left-6 top-6 z-40 cursor-pointer rounded-lg border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-white shadow-lg backdrop-blur-md transition hover:bg-white/20"
      >
        Home
      </button>
      <h1>{heading}</h1>
      <div className="bg-[rgba(46,109,155,0.5)] max-w-175 mx-auto rounded-md px-2 py-4 md:p-4">
        <div className="p-1">{children}</div>
      </div>
    </main>
  );
}

function Auth() {
  const { slug } = useParams();

  const [activeTab, setActiveTab] = useState(() => {
    return slug === "signup"
      ? "signup"
      : slug === "forgot-password"
        ? "reset-password"
        : "login";
  });

  useEffect(() => {
    const setTab = () => {
      setActiveTab(() => {
        return slug === "signup"
          ? "signup"
          : slug === "forgot-password"
            ? "reset-password"
            : "login";
      });
    };

    setTab();
  }, [slug]);

  if (activeTab === "reset-password") {
    return (
      <AuthPageFrame heading="Reset Your Password">
        <ForgetPasswordPanel />
      </AuthPageFrame>
    );
  } else if (activeTab === "signup") {
    return (
      <AuthPageFrame heading="Hii, welcome to my website!">
        <TabBtns activeTab={activeTab} setActiveTab={setActiveTab} />
        <SignupPanel />
      </AuthPageFrame>
    );
  } else {
    return (
      <AuthPageFrame heading="Welcome back dawg!">
        <TabBtns activeTab={activeTab} setActiveTab={setActiveTab} />
        <LoginPanel />
      </AuthPageFrame>
    );
  }
}

export default Auth;
