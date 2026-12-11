import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterForm } from "../types/registerSchema";
import { registerUser } from "../../../app/api/authApi";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { isUnexpectedApiError } from "../../../app/api/axios";
import { showUnexpectedError } from "../../../app/slice/errorSlice";
import { useAppDispatch } from "../../../app/store/hooks";

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });
  const onSubmit = async (payload: RegisterForm) => {
    setServerError("");
    try {
      await registerUser(payload);
      navigate("/login", {
        replace: true,
        state: { registrationSuccessful: true },
      });
    } catch (error: unknown) {
      if (axios.isCancel(error)) return;

      if (isUnexpectedApiError(error)) {
        dispatch(showUnexpectedError());
      } else if (
        axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === "string" &&
        error.response.data.message.trim()
      ) {
        setServerError(error.response.data.message);
      } else {
        dispatch(showUnexpectedError());
      }
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold text-center mb-10">Register</h1>
      <div className="mx-auto max-w-xl">
        <form className="grid gap-8" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label htmlFor="firstName" className="block mb-1 font-medium">
                First Name
              </label>
              <input
                type="text"
                id="firstName"
                {...register("firstName")}
                className="border rounded-md h-10 px-3 focus:outline-none w-full focus:ring-2 focus:ring-emerald-400"
              />
              {errors.firstName && (
                <p className="text-red-500 text-sm">
                  {errors.firstName.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="lastName" className="block mb-1 font-medium">
                Last Name
              </label>
              <input
                type="text"
                id="lastName"
                {...register("lastName")}
                className="border rounded-md h-10 px-3 focus:outline-none w-full focus:ring-2 focus:ring-emerald-400"
              />
              {errors.lastName && (
                <p className="text-red-500 text-sm">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label htmlFor="email" className="block mb-1 font-medium">
                Email
              </label>
              <input
                type="email"
                id="email"
                {...register("email")}
                className="border rounded-md h-10 px-3 focus:outline-none w-full focus:ring-2 focus:ring-emerald-400"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="phoneNumber" className="block mb-1 font-medium">
                Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                {...register("phoneNumber")}
                className="border rounded-md h-10 px-3 focus:outline-none w-full focus:ring-2 focus:ring-emerald-400"
              />
              {errors.phoneNumber && (
                <p className="text-red-500 text-sm">
                  {errors.phoneNumber.message}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1">
            <label htmlFor="password" className="block mb-1 font-medium">
              Password
            </label>
            <input
              type="password"
              id="password"
              {...register("password")}
              className="border rounded-md h-10 px-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>
          <div className="grid grid-cols-1">
            <label htmlFor="confirmPassword" className="block mb-1 font-medium">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              {...register("confirmPassword")}
              className="border rounded-md h-10 px-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1">
            <input
              type="submit"
              value={isSubmitting ? "Creating account..." : "Submit"}
              disabled={isSubmitting}
              className="border rounded-md bg-[#c8e6c9] font-bold text-md h-11 hover:bg-[#b5ddb6] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            />
            {serverError && (
              <p role="alert" className="text-red-500 text-center p-3">
                {serverError}
              </p>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
