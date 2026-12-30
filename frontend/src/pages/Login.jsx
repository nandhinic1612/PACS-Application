
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Login({ onLogin }) {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (event) => {

    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {

      const response = await fetch(
        "http://localhost:8080/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            username,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        onLogin(username);
        navigate("/dashboard", { replace: true });
      } else {
        setMessage(data.message || "Login failed");
      }

    } catch {
      setMessage("Unable to connect to the backend.");
    } finally {
      setPassword("");
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <h1>PACS</h1>

        <p className="subtitle">
          Physical Access Control System
        </p>

        <h2>Login</h2>

        <form onSubmit={handleLogin}>

          <label>Username</label>

          <input
            type="text"
            value={username}
            placeholder="Enter username"
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            value={password}
            placeholder="Enter password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {message && (
          <div className="error">{message}</div>
        )}

      </div>
    </div>
  );
}

export default Login;
