import StaffRoute from "../../components/StaffRoute";
import Dashboard from "../../views/Dashboard";
export const metadata = { title: "Dashboard", robots: { index: false } };
export default function Page() {
  return (
    <StaffRoute>
      <Dashboard />
    </StaffRoute>
  );
}
