import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AuthLayout from "./layouts/AuthLayout";
import PatientLayout from "./layouts/PatientLayout";
import DoctorLayout from "./layouts/DoctorLayout";
import AdminLayout from "./layouts/AdminLayout";

import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminDoctorVerification from "./pages/admin/DoctorVerification";
import Home from "./pages/public/Home";
import Services from "./pages/public/Services";
import Features from "./pages/public/Features";
import Security from "./pages/public/Security";
import ForDoctors from "./pages/public/ForDoctors";
import About from "./pages/public/About";
import PrivacyPolicy from "./pages/public/PrivacyPolicy";
import Terms from "./pages/public/Terms";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import PatientDashboard from "./pages/patient/Dashboard";
import PatientAppointments from "./pages/patient/Appointments";
import PatientMedicalRecords from "./pages/patient/MedicalRecords";
import PatientPrescriptions from "./pages/patient/Prescriptions";
import PatientConsultations from "./pages/patient/Consultations";
import PatientDoctors from "./pages/patient/Doctors";
import PatientEmergencyCard from "./pages/patient/EmergencyCard";
import PatientNotifications from "./pages/patient/Notifications";
import PatientChat from "./pages/patient/Chat";
import PatientSettings from "./pages/patient/Settings";
import PatientPayments from "./pages/patient/Payments";
import PatientPaymentDetails from "./pages/patient/PaymentDetails";
import PatientMakePayment from "./pages/patient/MakePayment";

import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorRevenue from "./pages/doctor/Revenue";
import DoctorAppointments from "./pages/doctor/Appointments";
import DoctorPatients from "./pages/doctor/Patients";
import DoctorConsultations from "./pages/doctor/Consultations";
import DoctorPrescriptions from "./pages/doctor/Prescriptions";
import DoctorSettings from "./pages/doctor/Settings";
import DoctorNotifications from "./pages/doctor/Notifications";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminDoctors from "./pages/admin/Doctors";
import AdminPatients from "./pages/admin/Patients";
import AdminAppointments from "./pages/admin/Appointments";
import AdminAuditLogs from "./pages/admin/AuditLogs";
import AdminSecurity from "./pages/admin/Security";
import AdminSettings from "./pages/admin/Settings";
import AdminRevenue from "./pages/admin/Revenue";
import Payment from "./pages/admin/Payment";
import PaymentHistory from "./pages/admin/PaymentHistory";
import AdminConsultations from "./pages/admin/Consultations";
import DoctorVerification from "./pages/doctor/Verification";
function App() {
  return (
    <Routes>
      {/* ========================================= */}
      {/* PUBLIC ROUTES */}
      {/* ========================================= */}

      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />

        <Route
          path="/services"
          element={<Services />}
        />

        <Route
          path="/features"
          element={<Features />}
        />

        <Route
          path="/security"
          element={<Security />}
        />

        <Route
          path="/for-doctors"
          element={<ForDoctors />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/privacy-policy"
          element={<PrivacyPolicy />}
        />

        <Route
          path="/terms"
          element={<Terms />}
        />
      </Route>

      {/* ========================================= */}
      {/* AUTH ROUTES */}
      {/* ========================================= */}

      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />
      </Route>

      {/* ========================================= */}
      {/* PATIENT ROUTES */}
      {/* ========================================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["PATIENT"]}
          />
        }
      >
        <Route element={<PatientLayout />}>
          <Route
            path="/patient"
            element={
              <Navigate
                to="/patient/dashboard"
                replace
              />
            }
          />

          <Route
            path="/patient/dashboard"
            element={<PatientDashboard />}
          />

          <Route
            path="/patient/appointments"
            element={<PatientAppointments />}
          />

          <Route
            path="/patient/medical-records"
            element={<PatientMedicalRecords />}
          />

          <Route
            path="/patient/prescriptions"
            element={<PatientPrescriptions />}
          />

          <Route
            path="/patient/consultations"
            element={<PatientConsultations />}
          />

          <Route
            path="/patient/doctors"
            element={<PatientDoctors />}
          />

          <Route
            path="/patient/emergency-card"
            element={<PatientEmergencyCard />}
          />

          <Route
            path="/patient/notifications"
            element={<PatientNotifications />}
          />

          <Route
            path="/patient/chat"
            element={<PatientChat />}
          />

          <Route
            path="/patient/settings"
            element={<PatientSettings />}
          />

          <Route
            path="/patient/payments"
            element={<PatientPayments />}
          />

          <Route
            path="/patient/payments/:paymentId"
            element={<PatientPaymentDetails />}
          />

          <Route
            path="/patient/payment/:appointmentId"
            element={<PatientMakePayment />}
          />
        </Route>
      </Route>

      {/* ========================================= */}
      {/* DOCTOR ROUTES */}
      {/* ========================================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["DOCTOR"]}
          />
        }
      >
        <Route element={<DoctorLayout />}>
          <Route
            path="/doctor"
            element={
              <Navigate
                to="/doctor/dashboard"
                replace
              />
            }
          />

          <Route
            path="/doctor/dashboard"
            element={<DoctorDashboard />}
          />

          <Route
            path="/doctor/appointments"
            element={<DoctorAppointments />}
          />

          <Route
            path="/doctor/patients"
            element={<DoctorPatients />}
          />

          <Route
            path="/doctor/consultations"
            element={<DoctorConsultations />}
          />

          <Route
            path="/doctor/prescriptions"
            element={<DoctorPrescriptions />}
          />

          <Route
            path="/doctor/settings"
            element={<DoctorSettings />}
          />

          <Route
            path="/doctor/revenue"
            element={<DoctorRevenue />}
          />
          <Route
            path="/doctor/verification"
            element={<DoctorVerification />}
          />
          <Route
            path="/doctor/notifications"
            element={<DoctorNotifications />}
          />
        </Route>

      </Route>

      {/* ========================================= */}
      {/* ADMIN ROUTES */}
      {/* ========================================= */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["ADMIN"]}
          />
        }
      >
        <Route element={<AdminLayout />}>
          <Route
            path="/admin"
            element={
              <Navigate
                to="/admin/dashboard"
                replace
              />
            }
          />

          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/users"
            element={<AdminUsers />}
          />

          <Route
            path="/admin/doctors"
            element={<AdminDoctors />}
          />

          <Route
            path="/admin/patients"
            element={<AdminPatients />}
          />

          <Route
            path="/admin/appointments"
            element={<AdminAppointments />}
          />

          <Route
            path="/admin/audit-logs"
            element={<AdminAuditLogs />}
          />

          <Route
            path="/admin/security"
            element={<AdminSecurity />}
          />

          <Route
            path="/admin/settings"
            element={<AdminSettings />}
          />

          <Route
            path="/admin/revenue"
            element={<AdminRevenue />}
          />

          <Route
            path="/admin/payments"
            element={<Payment />}
          />

          <Route
            path="/admin/payment-history"
            element={<PaymentHistory />}
          />
          <Route
            path="/admin/doctor-verification"
            element={<AdminDoctorVerification />}
          />
          <Route
            path="/admin/consultations"
            element={<AdminConsultations />}
          />
        </Route>
      </Route>

      {/* ========================================= */}
      {/* UNKNOWN ROUTES */}
      {/* ========================================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;