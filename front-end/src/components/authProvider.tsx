import { useState, useEffect } from "react";
import authContext from "../hooks/contexts/authContext";
import callApi from "../lib/callApi";
import { jwtDecode, type JwtPayload } from "jwt-decode";

interface TokenPayload extends JwtPayload {
  email: string;
  id: string;
  isActive: boolean;
  role: "admin" | "user";
  type: string;
}

interface UserSnapshot {
  id: string;
  email: string;
  isVerified: boolean;
  role: "user" | "admin";
  isActive: boolean;
}

export interface UserProfile extends UserSnapshot {
  username: string;
  email: string;
  avatar: string;
  notification: {
    emailNotification: {
      commentAndLikes: boolean;
      orders: boolean;
    };
  };
  firstName: string;
  lastName: string;
  gender: string;
  bio: string;
  createdAt: Date | string;
}

export default function AuthContextProvider({ children }) {
  const [data, setData] = useState<
    UserSnapshot | UserProfile | undefined | null
  >(null);
  const [isAutheticated, setIsAutheticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errCode, setErrCode] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("idle");
  const [action, setAction] = useState<
    "verification" | "login" | "logout" | null
  >(null); // Tracks which auth action is in progress. Because isLoading is shared by many auth elements, so we use action to know which action is being performed.

  const executeApiCall = async <T,>(
    method: "get" | "post",
    endpoint: string,
    body?: any,
  ) => {
    try {
      setIsLoading(true);
      setData(null);
      setErrCode(null);
      setStatus("idle");

      const res = await callApi<T>({
        endpoint,
        method,
        body,
        withAuth: true,
      });

      setStatus("success");
      return res.data;
      //
    } catch (error: any) {
      setErrCode(error.response?.data?.error.code);
      setStatus("failed");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setIsLoading(false);
        return;
      }

      const payload: TokenPayload = jwtDecode(token);
      if (!payload.role) {
        setIsLoading(false);
        return;
      }

      const domain = payload.role === "admin" ? "admin" : "users";

      setIsAutheticated(false);
      setAction("verification");

      let profile: any;
      profile = await executeApiCall<UserProfile>("get", `/${domain}/me`);

      if (!profile) {
        const data = await executeApiCall<{ accessToken: string }>(
          "post",
          "/auth/refresh-token",
        );

        localStorage.setItem("accessToken", data?.accessToken || "");
        profile = await executeApiCall<UserProfile>("get", `/${domain}/me`);
      }

      if (profile) {
        setIsAutheticated(true);
        setData(profile);
      }
    };

    verifyToken();
  }, []);

  const login = async (body: { email: string; password: string }) => {
    setAction("login");
    setIsAutheticated(false);

    const data = await executeApiCall<{
      user: UserSnapshot;
      accessToken: string;
    }>("post", "/auth/login", body);

    localStorage.setItem("accessToken", data?.accessToken || "");

    const role = data?.user.role;
    const domain = role === "admin" ? "admin" : "users";

    if (errCode) return;

    const profile = await executeApiCall<UserProfile>("get", `/${domain}/me`);
    setData(profile);

    setIsAutheticated(true);
  };

  const logout = async () => {
    setAction("logout");

    await executeApiCall<null>("post", "/auth/log-out");

    setData(null);
    setIsAutheticated(false);
    localStorage.setItem("accessToken", "");
  };

  const updateUserProfile = (data: UserProfile) => {
    setData(data);
  };

  const value = {
    data,
    login,
    logout,
    updateUserProfile,
    isAutheticated,
    isLoading,
    errCode,
    status,
    action,
  };

  return <authContext.Provider value={value}>{children}</authContext.Provider>;
}
