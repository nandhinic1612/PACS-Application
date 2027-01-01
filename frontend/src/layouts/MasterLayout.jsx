import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./MasterLayout.css";
import logo from "../assets/images/logo.png";

function MasterLayout({ username, onLogout }) {

  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(null);

  const menus = [
    {
      name: "Masters",
      items: [
//         { name: "User Master", path: "/masters/users" },
        { name: "Department Master", path: "/masters/departments" },
        { name: "Room Master", path: "/masters/rooms" },
        { name: "Group Master", path: "/masters/groups" },
//         { name: "CA Master", path: "/masters/ca" },
//         { name: "Certificate Profile", path: "/masters/certificate-profile" },
//         { name: "End Entity Profile", path: "/masters/end-entity" }

      ]
    },
    {
      name: "View Pages",
      items: [
//         { name: "View Users", path: "/view/users" },
        { name: "View Departments", path: "/view/departments" },
        { name: "View Rooms", path: "/view/rooms" },
        { name: "View Groups", path: "/view/groups" },
//         { name: "View Certificates", path: "/view/certificates" },
//         { name: "View Certificate Authorities", path: "/view/ca" },
//         { name: "View Revoked Certificates", path: "/view/revoked" }
      ]
    },
    {
      name: "Administration",
      items: [
        { name: "System Configuration", path: "/admin/configuration" },
        { name: "Audit Logs", path: "/admin/audit-logs" },
        { name: "Change Password", path: "/admin/change-password" }
      ]
    }
  ];

  const handleLogout = () => {
    onLogout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="master-layout">

      <header className="master-header">

        <div className="brand">

          <div className="logo-container">
            <img
              src={logo}
              alt="CAIR DRDO Logo"
              className="brand-logo"
            />
          </div>

          <div className="brand-text">
            <h1>PACS</h1>
            <p>Physical Access Control System</p>
          </div>

        </div>

        <div className="user-info">
          Welcome, {username}
        </div>

      </header>

      <nav className="master-navbar">

        <NavLink
          to="/dashboard"
          className="nav-link"
          onClick={() => setOpenMenu(null)}
        >
          Dashboard
        </NavLink>

        {menus.map((menu) => (
          <div className="dropdown" key={menu.name}>

            <button
              className="nav-link"
              aria-expanded={openMenu === menu.name}
              onClick={() =>
                setOpenMenu(
                  openMenu === menu.name ? null : menu.name
                )
              }
            >
              {menu.name} &#9662;
            </button>

            {openMenu === menu.name && (
              <div className="dropdown-content">

                {menu.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setOpenMenu(null)}
                  >
                    {item.name}
                  </NavLink>
                ))}

              </div>
            )}

          </div>
        ))}

        <button
          className="signout-button"
          onClick={handleLogout}
        >
          Sign Out
        </button>

      </nav>

      <main className="master-content">
        <Outlet />
      </main>

      <footer className="master-footer">
        PACS | Physical Access Control System
      </footer>

    </div>
  );
}

export default MasterLayout;