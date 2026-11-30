import { useState } from "react";
import callApi from "../lib/callApi";

function useGoogleAuth() {
  const [isLoading, setLoading] = useState(false);
  const [errCode, setErrCode] = useState<string | undefined>(undefined);
  const [data, setData] = useState<any>(null);

  const getOauthUrl = async (state: string) => {
    try {
      setLoading(true);
      setErrCode(undefined);

      const res = await callApi<null>({
        body: null,
        method: "get",
        endpoint: `/auth/oauth/google?state=${state}`,
      });

      if (res.status) {
        setData(res.data);
      } else {
        setErrCode(data.error?.code);
      }
    } catch (error: any) {
      setLoading(false);
      console.log(error.response.data);

      const errCode: string = error.response.data.error.code;
      setErrCode(errCode);
    } finally {
      setLoading(false);
    }
  };

  return { isLoading, errCode, data, getOauthUrl };
}

export default useGoogleAuth;
