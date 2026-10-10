import {
  Bell,
  CalendarDays,
  CreditCard,
  FileText,
  HeartPulse,
  Home,
  MessageCircle,
  Pill,
  Settings,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import DashboardLayout from "./DashboardLayout";

function PatientLayout() {
  const navigation = [
    {
      label: "Overview",
      path: "/patient/dashboard",
      icon: Home,
      end: true,
    },
    {
      label: "Appointments",
      path: "/patient/appointments",
      icon: CalendarDays,
    },
    {
      label: "Doctors",
      path: "/patient/doctors",
      icon: Stethoscope,
    },
    {
      label: "Medical records",
      path: "/patient/medical-records",
      icon: FileText,
    },
    {
      label: "Prescriptions",
      path: "/patient/prescriptions",
      icon: Pill,
    },
    {
      label: "Consultations",
      path: "/patient/consultations",
      icon: HeartPulse,
    },
    {
      label: "Payments",
      path: "/patient/payments",
      icon: CreditCard,
    },
    {
      label: "Messages",
      path: "/patient/chat",
      icon: MessageCircle,
    },
    {
      label: "Notifications",
      path: "/patient/notifications",
      icon: Bell,
    },
    {
      divider: true,
      label: "Personal",
    },
    {
      label: "Emergency card",
      path: "/patient/emergency-card",
      icon: ShieldCheck,
    },
    {
      label: "Profile & settings",
      path: "/patient/settings",
      icon: Settings,
    },
  ];

  return (
    <DashboardLayout
      role="Patient"
      userName="Your Name"
      userEmail="patient@example.com"
      navigation={navigation}
      accent="teal"
    />
  );
}

export default PatientLayout;