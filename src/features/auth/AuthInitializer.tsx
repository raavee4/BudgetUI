import { useEffect, useState } from "react";
import { useAppDispatch } from "../../app/store/hooks";
import { getSession, refreshToken } from "../../app/api/authApi";
import { setCredentials } from "../../app/slice/authSlice";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const initialize = async () => {
      try {
        const session = await getSession();
        if (!session.sessionExists) {
          setLoading(false);
          return;
        }
        const response = await refreshToken();
        dispatch(
          setCredentials({
            accessToken: response.accessToken,
            expiresAt: response.expiresAt,
          }),
        );
      } catch {
        // User is anonymous.
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [dispatch]);

  if (loading) {
    return <div>Loading...</div>;
  }
  return <>{children}</>;
}
