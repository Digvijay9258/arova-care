import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { getDoctors } from "../../services/doctors";
import {
  getPatientAppointments,
} from "../../services/appointments";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../../services/payment";

const RAZORPAY_SCRIPT_URL =
  "https://checkout.razorpay.com/v1/checkout.js";

function MakePayment() {
  const navigate = useNavigate();
  const { appointmentId } = useParams();

  const [appointment, setAppointment] =
    useState(null);

  const [doctor, setDoctor] = useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isPaying, setIsPaying] =
    useState(false);

  const [error, setError] = useState("");

  const loadPaymentData = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const [appointmentsResponse, doctorsResponse] =
        await Promise.all([
          getPatientAppointments(),
          getDoctors(),
        ]);

      const appointments = Array.isArray(
        appointmentsResponse,
      )
        ? appointmentsResponse
        : Array.isArray(
              appointmentsResponse?.results,
            )
          ? appointmentsResponse.results
          : [];

      const doctors = Array.isArray(
        doctorsResponse,
      )
        ? doctorsResponse
        : Array.isArray(
              doctorsResponse?.results,
            )
          ? doctorsResponse.results
          : [];

      const matchedAppointment =
        appointments.find(
          (item) =>
            String(item?.id) ===
            String(appointmentId),
        );

      if (!matchedAppointment) {
        throw new Error(
          "Appointment not found.",
        );
      }

      setAppointment(matchedAppointment);

      const matchedDoctor =
        doctors.find(
          (item) =>
            String(item?.id) ===
            String(
              matchedAppointment?.doctor,
            ),
        ) || null;

      setDoctor(matchedDoctor);
    } catch (requestError) {
      console.error(
        "ArovaCare payment page error:",
        requestError,
      );

      setAppointment(null);
      setDoctor(null);

      setError(
        extractApiError(
          requestError,
          "We could not load this appointment.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    loadPaymentData();
  }, [loadPaymentData]);

  const consultationFee = useMemo(() => {
    const value = Number(
      doctor?.consultation_fee,
    );

    return Number.isFinite(value)
      ? value
      : 0;
  }, [doctor]);

  const canPay =
    appointment?.status === "ACCEPTED" &&
    consultationFee > 0;

  const handlePayment = async () => {
    if (!appointment) {
      toast.error(
        "Appointment information is unavailable.",
      );
      return;
    }

    if (appointment.status !== "ACCEPTED") {
      toast.error(
        "This appointment is not currently available for payment.",
      );
      return;
    }

    if (consultationFee <= 0) {
      toast.error(
        "The doctor's consultation fee is not available.",
      );
      return;
    }

    setIsPaying(true);
    setError("");

    try {
      await loadRazorpayScript();

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay could not be loaded. Please try again.",
        );
      }

      const orderResponse =
        await createRazorpayOrder({
          appointment: appointment.id,
          amount: consultationFee,
          currency: "INR",
        });

      const order = normalizeOrderResponse(
        orderResponse,
      );

      if (!order.orderId) {
        throw new Error(
          "The payment order was not created correctly.",
        );
      }

      const razorpayKey =
        orderResponse?.key_id ||
        orderResponse?.razorpay_key_id ||
        import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        throw new Error(
          "Razorpay configuration is missing.",
        );
      }

      const options = {
        key: razorpayKey,

        amount:
          order.amount ||
          Math.round(
            consultationFee * 100,
          ),

        currency:
          order.currency || "INR",

        name: "ArovaCare",

        description:
          "Healthcare consultation",

        order_id: order.orderId,

        prefill: {
          name: "",
          email: "",
        },

        notes: {
          appointment_id:
            String(appointment.id),
        },

        theme: {
          color: "#0d9488",
        },

        modal: {
          ondismiss: () => {
            setIsPaying(false);
          },
        },

        handler: async function (
          razorpayResponse,
        ) {
          try {
            const verificationResponse =
              await verifyRazorpayPayment({
                paymentId:
                  orderResponse?.payment_id ||
                  orderResponse?.payment?.id ||
                  orderResponse?.id,

                razorpayOrderId:
                  razorpayResponse?.razorpay_order_id,

                razorpayPaymentId:
                  razorpayResponse?.razorpay_payment_id,

                razorpaySignature:
                  razorpayResponse?.razorpay_signature,
              });

            const verifiedPayment =
              verificationResponse?.payment ||
              verificationResponse;

            toast.success(
              "Payment completed successfully.",
            );

            const paymentId =
              verifiedPayment?.id;

            if (paymentId) {
              navigate(
                `/patient/payments/${paymentId}`,
              );
            } else {
              navigate("/patient/payments");
            }
          } catch (verificationError) {
            console.error(
              "ArovaCare payment verification error:",
              verificationError,
            );

            const message =
              extractApiError(
                verificationError,
                "Payment was received but could not be verified. Please contact support before attempting another payment.",
              );

            setError(message);
            toast.error(message);
            setIsPaying(false);
          }
        },
      };

      const razorpay =
        new window.Razorpay(options);

      razorpay.on(
        "payment.failed",
        (response) => {
          console.error(
            "Razorpay payment failed:",
            response,
          );

          const description =
            response?.error?.description ||
            "The payment could not be completed.";

          setError(description);
          toast.error(description);
          setIsPaying(false);
        },
      );

      razorpay.open();
    } catch (paymentError) {
      console.error(
        "ArovaCare payment error:",
        paymentError,
      );

      const message =
        extractApiError(
          paymentError,
          "We could not start the payment. Please try again.",
        );

      setError(message);
      toast.error(message);
      setIsPaying(false);
    }
  };

  if (isLoading) {
    return <PaymentLoading />;
  }

  if (error && !appointment) {
    return (
      <PaymentError
        message={error}
        onBack={() =>
          navigate("/patient/appointments")
        }
      />
    );
  }

  if (!appointment) {
    return (
      <PaymentError
        message="This appointment could not be found."
        onBack={() =>
          navigate("/patient/appointments")
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={() =>
          navigate("/patient/appointments")
        }
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to appointments
      </button>

      <div>
        <p className="text-sm font-medium text-teal-600">
          Secure payment
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          Pay consultation fee
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Complete the payment for your accepted ArovaCare
          consultation.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm leading-6 text-red-700">
            {error}
          </p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Appointment */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              {doctor?.profile_photo ? (
                <img
                  src={doctor.profile_photo}
                  alt=""
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <UserRound size={21} />
              )}
            </div>

            <div>
              <h2 className="font-semibold text-slate-950">
                Dr.{" "}
                {doctor?.full_name ||
                  appointment?.doctor_email ||
                  "Doctor"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {doctor?.specialization ||
                  "Healthcare professional"}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <DetailItem
              icon={CalendarDays}
              label="Appointment date"
              value={
                appointment.appointment_date ||
                "Not provided"
              }
            />

            <DetailItem
              icon={ClockIcon}
              label="Appointment time"
              value={
                appointment.appointment_time ||
                "Not provided"
              }
            />

            <DetailItem
              icon={Stethoscope}
              label="Reason"
              value={
                appointment.reason ||
                "General consultation"
              }
            />

            <DetailItem
              icon={CheckCircle2}
              label="Appointment status"
              value={appointment.status}
            />
          </div>

          {appointment.notes ? (
            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Additional notes
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {appointment.notes}
              </p>
            </div>
          ) : null}
        </section>

        {/* Payment summary */}

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <CreditCard size={19} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-950">
                Payment summary
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Secure online payment
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">
                Consultation fee
              </span>

              <span className="text-lg font-bold text-slate-950">
                {formatCurrency(
                  consultationFee,
                )}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-teal-50 px-3 py-3">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-teal-600"
              />

              <p className="text-xs leading-5 text-teal-800">
                Payment is processed securely through Razorpay.
                Your payment is verified by the ArovaCare backend.
              </p>
            </div>
          </div>

          {!canPay ? (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-800">
                Payment unavailable
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-700">
                {appointment.status !== "ACCEPTED"
                  ? "This appointment must be accepted by the doctor before payment is available."
                  : "The doctor's consultation fee is not currently available."}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePayment}
              disabled={isPaying}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPaying ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard size={17} />
                  Pay {formatCurrency(consultationFee)}
                </>
              )}
            </button>
          )}

          <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
            Do not refresh or close the payment window while your
            payment is being processed.
          </p>
        </section>
      </div>
    </div>
  );
}

/* ========================================================= */
/* DETAIL ITEM */
/* ========================================================= */

function DetailItem({
  icon,
  label,
  value,
}) {
  const Icon = icon;

  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon size={15} />

        <span className="text-xs font-medium">
          {label}
        </span>
      </div>

      <p className="mt-2 text-sm font-semibold capitalize text-slate-800">
        {value}
      </p>
    </div>
  );
}

function ClockIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
  );
}

/* ========================================================= */
/* LOADING */
/* ========================================================= */

function PaymentLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />

      <div>
        <div className="h-8 w-64 animate-pulse rounded bg-slate-100" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}

/* ========================================================= */
/* ERROR */
/* ========================================================= */

function PaymentError({
  message,
  onBack,
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <CreditCard size={24} />
        </div>

        <h1 className="mt-5 text-lg font-bold text-slate-950">
          Payment unavailable
        </h1>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          {message}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <ArrowLeft size={16} />
          Back to appointments
        </button>
      </div>
    </div>
  );
}

/* ========================================================= */
/* RAZORPAY */
/* ========================================================= */

function loadRazorpayScript() {
  if (window.Razorpay) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existingScript =
      document.querySelector(
        `script[src="${RAZORPAY_SCRIPT_URL}"]`,
      );

    if (existingScript) {
      existingScript.addEventListener(
        "load",
        resolve,
      );

      existingScript.addEventListener(
        "error",
        () =>
          reject(
            new Error(
              "Razorpay could not be loaded.",
            ),
          ),
      );

      return;
    }

    const script =
      document.createElement("script");

    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;

    script.onload = () => resolve();

    script.onerror = () =>
      reject(
        new Error(
          "Razorpay could not be loaded.",
        ),
      );

    document.body.appendChild(script);
  });
}

/* ========================================================= */
/* RESPONSE HELPERS */
/* ========================================================= */

function normalizeOrderResponse(response) {
  const order =
    response?.order || response;

  return {
    orderId:
      order?.id ||
      order?.order_id ||
      order?.razorpay_order_id ||
      null,

    amount:
      Number(order?.amount) || null,

    currency:
      order?.currency || "INR",
  };
}

function extractApiError(
  requestError,
  fallback,
) {
  if (
    requestError instanceof Error &&
    requestError.message
  ) {
    return requestError.message;
  }

  const data = requestError?.response?.data;

  if (!data) {
    return fallback;
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return String(data.detail);
  }

  if (data.error) {
    return String(data.error);
  }

  if (data.message) {
    return String(data.message);
  }

  for (const [
    field,
    value,
  ] of Object.entries(data)) {
    if (
      Array.isArray(value) &&
      value.length
    ) {
      return String(value[0]);
    }

    if (typeof value === "string") {
      return `${field}: ${value}`;
    }
  }

  return fallback;
}

function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;
}

export default MakePayment;