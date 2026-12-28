import type {
  ProfileResponse,
  UpdateProfileRequest,
} from "../../features/profile/types/profile";
import api from "./axios";

export const getProfile = async (): Promise<ProfileResponse> => {
  const response = await api.get<ProfileResponse>("profile");
  return response.data;
};

export const updateProfile = async (
  request: UpdateProfileRequest,
): Promise<ProfileResponse> => {
  const response = await api.put<ProfileResponse>("profile", request);
  return response.data;
};
