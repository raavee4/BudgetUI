import { useEffect, useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { getProfile, updateProfile } from "../../../app/api/profileApi";
import { useAppDispatch } from "../../../app/store/hooks";
import { showUnexpectedError } from "../../../app/slice/errorSlice";
import type { ProfileResponse } from "../types/profile";
import { profileSchema } from "../types/profileSchema";
import type {
  ProfileFormInput,
  ProfileFormValues,
} from "../types/profileSchema";

type ProfilePreferences = Pick<
  ProfileResponse,
  "budgetFrequency" | "reportFrequency" | "savingPreference"
>;

function getProfilePreferences(profile: ProfileResponse): ProfilePreferences {
  return {
    budgetFrequency: profile.budgetFrequency,
    reportFrequency: profile.reportFrequency,
    savingPreference: profile.savingPreference,
  };
}

function getFormValues(profile: ProfileResponse): ProfileFormInput {
  return {
    age: profile.age === null ? "" : String(profile.age),
    monthlyIncome:
      profile.monthlyIncome === null ? "" : String(profile.monthlyIncome),
  };
}

function getExpectedApiErrorMessage(error: unknown): string | null {
  if (
    axios.isAxiosError<{ message?: unknown }>(error) &&
    error.response &&
    error.response.status < 500 &&
    typeof error.response.data?.message === "string" &&
    error.response.data.message.trim()
  ) {
    return error.response.data.message;
  }

  return null;
}

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [preferences, setPreferences] = useState<ProfilePreferences | null>(
    null,
  );
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      age: "",
      monthlyIncome: "",
    },
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        setPreferences(getProfilePreferences(profile));
        reset(getFormValues(profile));
      } catch (error: unknown) {
        if (axios.isCancel(error)) return;

        const message = getExpectedApiErrorMessage(error);
        if (message) {
          setServerError(message);
        } else {
          dispatch(showUnexpectedError());
        }
      } finally {
        setIsLoading(false);
      }
    };
    void loadProfile();
  }, [dispatch, reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!preferences) {
      setServerError("Your profile is not ready yet. Please try again.");
      return;
    }
    setServerError("");
    setSuccessMessage("");

    try {
      const updatedProfile = await updateProfile({ ...preferences, ...values });
      setPreferences(getProfilePreferences(updatedProfile));
      reset(getFormValues(updatedProfile));
      setSuccessMessage("Profile Updated");
    } catch (error: unknown) {
      if (axios.isCancel(error)) return;

      const message = getExpectedApiErrorMessage(error);
      if (message) {
        setServerError(message);
      } else {
        dispatch(showUnexpectedError());
      }
    }
  };

  if (isLoading) {
    return <p role="status">Loading profile...</p>;
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-center text-3xl font-bold">Your profile</h1>
      <p className="mb-6 text-center">
        Enter your age and monthly income in US dollars.
      </p>
      <form className="grid gap-6" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label htmlFor="age" className="mb-1 block font-medium">
            Age
          </label>
          <input
            id="age"
            type="text"
            inputMode="numeric"
            {...register("age")}
            aria-invalid={Boolean(errors.age)}
            aria-describedby={errors.age ? "age-error" : undefined}
            className="h-10 w-full rounded-md border px-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          {errors.age && (
            <p id="age-error" className="text-sm text-red-600">
              {errors.age.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="monthlyIncome" className="mb-1 block font-medium">
            Monthly income (USD)
          </label>
          <input
            id="monthlyIncome"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            {...register("monthlyIncome")}
            aria-invalid={Boolean(errors.monthlyIncome)}
            aria-describedby={errors.monthlyIncome ? "income-error" : undefined}
            className="h-10 w-full rounded-md border px-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          {errors.monthlyIncome && (
            <p id="income-error" className="text-sm text-red-600">
              {errors.monthlyIncome.message}
            </p>
          )}
        </div>

        {serverError && (
          <p role="alert" className="text-sm text-red-600">
            {serverError}
          </p>
        )}

        {successMessage && (
          <p role="status" className="text-sm text-brand-green-dark">
            {successMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !preferences}
          className="h-11 rounded-md border bg-brand-green font-bold transition-colors hover:bg-[#b5ddb6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
}
