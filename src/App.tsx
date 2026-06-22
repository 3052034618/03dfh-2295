import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import WorkbenchPage from "@/pages/WorkbenchPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WorkbenchPage />} />
        <Route path="/archive" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
