import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login.js";
import Dashboard from "./pages/Dashboard.js";
import PlaceholderPage from "./pages/PlaceholderPage.js";
import MasterLayout from "./layouts/MasterLayout";

import DepartmentMaster from "./pages/masters/DepartmentMaster.js";
import RoomMaster from "./pages/masters/RoomMaster.js";
import GroupMaster from "./pages/masters/GroupMaster.js";

import ViewDepartments from "./pages/view/ViewDepartments.js";
import ViewRooms from "./pages/view/ViewRooms.js";
import ViewGroups from "./pages/view/ViewGroups.js";

function App() {

  const [username, setUsername] = useState(null);

  const handleLogin = (loggedInUser) => {
    setUsername(loggedInUser);
  };

  const handleLogout = () => {
    setUsername(null);
  };

  return (
    <BrowserRouter>
      <Routes>

        {/* Login Page */}

        <Route
          path="/login"
          element={
            username
              ? <Navigate to="/dashboard" replace />
              : <Login onLogin={handleLogin} />
          }
        />

        {/* Protected Master Layout */}

        <Route
          element={
            username
              ? <MasterLayout
                  username={username}
                  onLogout={handleLogout}
                />
              : <Navigate to="/login" replace />
          }
        >

          {/* Dashboard */}

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Masters */}

          <Route
            path="/masters/users"
            element={<PlaceholderPage />}
          />

          <Route
            path="/masters/ca"
            element={<PlaceholderPage />}
          />

          <Route
            path="/masters/certificate-profile"
            element={<PlaceholderPage />}
          />

          <Route
            path="/masters/end-entity"
            element={<PlaceholderPage />}
          />

          <Route
            path="/masters/departments"
            element={<DepartmentMaster username={username} />}
          />

          <Route
            path="/masters/rooms"
            element={<RoomMaster username={username} />}
          />

          {/* NEW: Group Master */}

          <Route
            path="/masters/groups"
            element={<GroupMaster username={username} />}
          />

          {/* View Pages */}

          <Route
            path="/view/users"
            element={<PlaceholderPage />}
          />

          <Route
            path="/view/certificates"
            element={<PlaceholderPage />}
          />

          <Route
            path="/view/ca"
            element={<PlaceholderPage />}
          />

          <Route
            path="/view/revoked"
            element={<PlaceholderPage />}
          />

          <Route
            path="/view/departments"
            element={<ViewDepartments />}
          />

          <Route
            path="/view/rooms"
            element={<ViewRooms />}
          />

          {/* NEW: View Groups */}

          <Route
            path="/view/groups"
            element={<ViewGroups />}
          />

          {/* Administration */}

          <Route
            path="/admin/configuration"
            element={<PlaceholderPage />}
          />

          <Route
            path="/admin/audit-logs"
            element={<PlaceholderPage />}
          />

          <Route
            path="/admin/change-password"
            element={<PlaceholderPage />}
          />

        </Route>

        {/* Default Redirect */}

        <Route
          path="*"
          element={
            <Navigate
              to={username ? "/dashboard" : "/login"}
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;