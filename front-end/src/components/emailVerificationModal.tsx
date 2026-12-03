import { motion } from "motion/react";
import OTPInput from "./OTPInput";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import callApi from "../lib/callApi";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function EmailVerificationModal({
  onClose,
  email,
}: {
  email: string;
  onClose: () => void;
}) {
  const RESEND_SECONDS = 60;
  const [verificationCode, setVerificationCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const navigate = useNavigate();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const verifyCodeMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<null>({
        endpoint: "/auth/verify-email",
        method: "post",
        body: data,
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("Email verified successfully! You can log in now, gang.", {
        duration: 5000,
        id: "email-verification-success",
        position: "top-center",
      });

      onClose();
      navigate("/auth/login");
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data?.error?.code;
      switch (errCode) {
        case "VERIFICATION_CODE_INVALID": {
          toast.error("Invalid verification code. Please try again.", {
            duration: 5000,
            id: "email-verification-error",
            position: "top-center",
          });
          break;
        }

        case "VERIFICATION_CODE_EXPIRED": {
          toast.error(
            "Verification code has expired. Please request a new one.",
            {
              duration: 5000,
              id: "email-verification-error",
              position: "top-center",
            },
          );
          break;
        }

        default: {
          toast.error("An error occurred during email verification.", {
            duration: 5000,
            id: "email-verification-error",
            position: "top-center",
          });
        }
      }
    },
  });

  const resendCodeMutation = useMutation({
    mutationFn: async (data) => {
      const res = await callApi<null>({
        endpoint: "/auth/resend-verification-email",
        method: "post",
        body: data,
      });

      return res.data;
    },
    onSuccess: () => {
      toast.success("Verification code resent successfully!", {
        duration: 5000,
        id: "resend-verification-success",
        position: "top-center",
      });

      setSecondsLeft(RESEND_SECONDS);
    },
    onError: (error: any) => {
      const errCode: string = error?.response?.data?.error?.code;

      switch (errCode) {
        case "USER_ALREADY_VERIFIED": {
          toast.error("Your email is already verified.", {
            duration: 5000,
            id: "user-already-verified-error",
            position: "top-center",
          });

          onClose();
          break;
        }

        case "RATE_LIMIT_EXCEEDED": {
          toast.error("Too many requests. Please try again in a few minutes.", {
            duration: 5000,
            id: "rate-limit-exceeded-for-verification-error",
            position: "top-center",
          });

          onClose();
          break;
        }

        default: {
          toast.error(
            "An error occurred while resending the verification code.",
            {
              duration: 5000,
              id: "resend-verification-error",
              position: "top-center",
            },
          );
        }
      }
    },
  });

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40"></div>
      <motion.div className="text-white px-10 fixed top-[45%] md:top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-113 h-100 flex flex-col items-center justify-center bg-[rgba(46,109,155,1)] bg-opacity-50 z-50 border border-white rounded">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-2xl leading-none cursor-pointer"
        >
          ✕
        </button>
        <h2 className="text-center text-balance">
          Please check your email for the verification code
        </h2>
        <div className="w-full mt-10 flex flex-col gap-7 max-w-100 mx-auto">
          <OTPInput onChange={setVerificationCode} />
          <button
            style={{ color: "white", fontSize: "1.1rem" }}
            disabled={
              verificationCode.length !== 6 || verifyCodeMutation.isPending
            }
            className="button-primary w-full h-14"
            onClick={() => {
              const body: any = { email, code: verificationCode.trim() };
              verifyCodeMutation.mutate(body);
            }}
          >
            {verifyCodeMutation.isPending ? "Verifying..." : "Verify"}
          </button>
          <div className="w-full max-w-100 mt-5 flex justify-between items-center text-sm">
            <span>
              {secondsLeft > 0
                ? `Resend available in ${minutes}:${seconds}`
                : "Didn't get the code?"}
            </span>
            <button
              disabled={secondsLeft > 0 || resendCodeMutation.isPending}
              onClick={() => {
                const body: any = { email };
                resendCodeMutation.mutate(body);
              }}
              className="underline cursor-pointer disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {resendCodeMutation.isPending ? "Sending..." : "Resend Code"}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}
