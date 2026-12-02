import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginForm } from "../types/loginSchema";
import { loginUser } from "../../../app/api/authApi";
import { setCredentials } from "../authSlice";
import { useAppDispatch } from "../../../app/store/hooks";
import type { LoginResponse } from "../types/auth";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const onSubmit = async (payload: LoginForm) => {
    setServerError("");
    try {
      const result: LoginResponse = await loginUser(payload);
      dispatch(
        setCredentials({
          accessToken: result.accessToken,
          expiresAt: result.expiresAt,
        }),
      );
      navigate("/");
    } catch (error: any) {
      setServerError(
        error.response.data.message ?? "An unexpected error occurred.",
      );
    }
  };
  return (
    <>
      <h1 className="text-3xl font-bold text-center mb-10">Login</h1>
      <div className="mx-auto max-w-md">
        <form className="grid gap-8" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1">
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
            <input
              type="submit"
              value="Submit"
              className="border rounded-md bg-[#c8e6c9] font-bold text-md  h-11 hover:bg-[#b5ddb6] transition-colors"
            />
            {serverError && (
              <div className="text-red-500 text-center p-3">{serverError}</div>
            )}
          </div>
        </form>
      </div>
    </>
  );
};

export default LoginPage;
