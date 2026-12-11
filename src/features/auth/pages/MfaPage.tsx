import { useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { QRCodeSVG } from "qrcode.react";
import { confirmMfa, setupMfa, verifyMfa } from "../../../app/api/authApi";
import { useAppDispatch } from "../../../app/store/hooks";
import { setCredentials } from "../../../app/slice/authSlice";
import type { MfaSetupResponse } from "../types/auth";
import { isUnexpectedApiError } from "../../../app/api/axios";
import { showUnexpectedError } from "../../../app/slice/errorSlice";

const navigationSchema = z.object({
  mode: z.enum(["enroll", "verify"]),
  token: z.string().min(1),
});

const codeSchema = z.object({
  digits: z.array(z.string().regex(/^[0-9]$/)).length(6),
});

type CodeForm = z.infer<typeof codeSchema>;

export default function MfaPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const navigation = navigationSchema.safeParse(location.state);
  const [setup, setSetup] = useState<MfaSetupResponse | null>(null);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showManualKey, setShowManualKey] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CodeForm>({
    resolver: zodResolver(codeSchema),
    defaultValues: {
      digits: ["", "", "", "", "", ""],
    },
  });

  if (!navigation.success) {
    return <Navigate to="/login" replace />;
  }

  const { mode, token } = navigation.data;
  const handleError = (error: unknown) => {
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
  };

  const startSetup = async () => {
    setServerError("");
    setIsSettingUp(true);

    try {
      const result = await setupMfa(token);
      setSetup(result);
    } catch (error: unknown) {
      handleError(error);
    } finally {
      setIsSettingUp(false);
    }
  };

  const onSubmit = async ({ digits }: CodeForm) => {
    setServerError("");

    try {
      const code = digits.join("");
      const result =
        mode === "enroll"
          ? await confirmMfa(token, code)
          : await verifyMfa(token, code);
      dispatch(
        setCredentials({
          accessToken: result.accessToken,
          expiresAt: result.expiresAt,
        }),
      );
      navigate("/profile", { replace: true });
    } catch (error: unknown) {
      handleError(error);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-4 text-center text-3xl font-bold">
        {mode === "enroll" ? "Set up verification" : "Verify your identity"}
      </h1>
      {mode === "enroll" && !setup ? (
        <div className="grid gap-6 text-center">
          <p>
            Add BudgetApp to your authenticator app to protect your account.
          </p>
          <button
            type="button"
            onClick={startSetup}
            disabled={isSettingUp}
            className="h-11 rounded-md border bg-brand-green font-bold  transition-colors hover:bg-[#b5ddb6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSettingUp ? "Starting setup..." : "Start Setup"}
          </button>
          {serverError && (
            <p role="alert" className="text-sm, text-red-600">
              {serverError}
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {mode === "enroll" && setup && (
            <div className="grid gap-3 rounded-md border border-brand-green-dark bg-brand-green p-4">
              {showManualKey ? (
                <>
                  <p>Enter this setup key in your authenticator app:</p>
                  <p className="break-all font-mono font-bold">
                    {setup.secret}
                  </p>
                </>
              ) : (
                <>
                  <p>Scan this QR code with your authenticator app:</p>
                  <div className="flex justify-center">
                    <QRCodeSVG
                      value={setup.otpAuthUri}
                      size={200}
                      marginSize={4}
                      title="Authenticator setup QR code"
                    />
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={() => setShowManualKey(!showManualKey)}
                className="text-brand-green-dark underline"
              >
                {showManualKey ? "Show QR code" : "Enter setup key instead"}
              </button>
              <p className="text-sm">
                Keep the QR code and setup key private. Then enter the six-digit
                code from your app below
              </p>
            </div>
          )}
          {mode === "verify" && (
            <p className="text-center">
              Enter the six-digit code from your authenticator app.
            </p>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6">
            <fieldset>
              <legend className="mb-3 text-center font-medium">
                Verification code
              </legend>

              <Controller
                control={control}
                name="digits"
                render={({ field }) => {
                  const updateDigits = (startIndex: number, text: string) => {
                    const cleaned = text.replace(/[\s-]/g, "");

                    if (!/^[0-9]+$/.test(cleaned)) {
                      return;
                    }

                    const firstIndex = cleaned.length === 6 ? 0 : startIndex;
                    const nextDigits = [...field.value];

                    for (let i = 0; i < cleaned.length; i += 1) {
                      const targetIndex = firstIndex + i;
                      if (targetIndex >= 6) break;
                      nextDigits[targetIndex] = cleaned[i];
                    }

                    field.onChange(nextDigits);
                    inputRefs.current[
                      Math.min(firstIndex + cleaned.length, 5)
                    ]?.focus();
                  };

                  const handlePaste = (
                    event: ClipboardEvent<HTMLInputElement>,
                    index: number,
                  ) => {
                    event.preventDefault();
                    updateDigits(index, event.clipboardData.getData("text"));
                  };

                  const handleKeyDown = (
                    event: KeyboardEvent<HTMLInputElement>,
                    index: number,
                  ) => {
                    if (event.key === "Backspace") {
                      event.preventDefault();

                      const nextDigits = [...field.value];
                      const targetIndex =
                        nextDigits[index] || index === 0 ? index : index - 1;

                      nextDigits[targetIndex] = "";
                      field.onChange(nextDigits);
                      inputRefs.current[targetIndex]?.focus();
                    } else if (event.key === "ArrowLeft" && index > 0) {
                      event.preventDefault();
                      inputRefs.current[index - 1]?.focus();
                    } else if (event.key === "ArrowRight" && index < 5) {
                      event.preventDefault();
                      inputRefs.current[index + 1]?.focus();
                    }
                  };

                  return (
                    <div className="flex justify-center gap-2">
                      {field.value.map((digit, index) => (
                        <input
                          key={index}
                          ref={(element) => {
                            inputRefs.current[index] = element;
                            if (index === 0) field.ref(element);
                          }}
                          type="text"
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          maxLength={1}
                          value={digit}
                          onBlur={field.onBlur}
                          onFocus={(event) => event.target.select()}
                          onChange={(event) => {
                            if (event.target.value === "") {
                              const nextDigits = [...field.value];
                              nextDigits[index] = "";
                              field.onChange(nextDigits);
                            } else {
                              updateDigits(index, event.target.value);
                            }
                          }}
                          onPaste={(event) => handlePaste(event, index)}
                          onKeyDown={(event) => handleKeyDown(event, index)}
                          aria-label={`Digit ${index + 1} of 6`}
                          aria-invalid={Boolean(errors.digits)}
                          aria-describedby={
                            errors.digits ? "code-error" : undefined
                          }
                          className="h-12 w-10 rounded-md border text-center text-xl focus:outline-none focus:ring-2 focus:ring-brand-green-dark sm:w-12"
                        />
                      ))}
                    </div>
                  );
                }}
              />

              {errors.digits && (
                <p
                  id="code-error"
                  role="alert"
                  className="mt-2 text-center text-sm text-red-600"
                >
                  Enter all six digits.
                </p>
              )}
            </fieldset>

            {serverError && (
              <p role="alert" className="text-center text-sm text-red-600">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 rounded-md border bg-brand-green font-bold transition-colors hover:bg-[#b5ddb6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Verifying..." : "Verify"}
            </button>
          </form>
        </div>
      )}

      <p className="mt-6 text-center">
        <Link to="/login" className="text-brand-green-dark underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
