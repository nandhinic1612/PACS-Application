import { createElement, useState } from "react";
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

  return createElement(
    "div",
    { className: "login-container" },

    createElement(
      "div",
      { className: "login-card" },

      createElement("h1", null, "PACS"),

      createElement(
        "p",
        { className: "subtitle" },
        "Physical Access Control System"
      ),

      createElement("h2", null, "Login"),

      createElement(
        "form",
        { onSubmit: handleLogin },

        createElement("label", null, "Username"),

        createElement("input", {
          type: "text",
          value: username,
          placeholder: "Enter username",
          onChange: (e) => setUsername(e.target.value),
          required: true
        }),

        createElement("label", null, "Password"),

        createElement("input", {
          type: "password",
          value: password,
          placeholder: "Enter password",
          onChange: (e) => setPassword(e.target.value),
          required: true
        }),

        createElement(
          "button",
          {
            type: "submit",
            disabled: loading
          },
          loading ? "Logging in..." : "Login"
        )
      ),

      message
        ? createElement(
            "div",
            { className: "error" },
            message
          )
        : null
    )
  );
}

export default Login;