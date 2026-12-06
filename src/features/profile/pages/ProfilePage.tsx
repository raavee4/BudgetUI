import { useEffect } from "react";
import { getProfile } from "../../../app/api/profileApi";

export default function ProfilePage() {
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        console.log(profile);
      } catch (error) {
        console.log(error);
      }
    };
    loadProfile();
  }, []);

  return <div>Profile Page</div>;
}
