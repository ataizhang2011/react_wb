import { useEffect, useState } from "react";
import api from "./api";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get("/me")
      .then((res) => setCurrentUser(res.data.data))
      .catch(() => setCurrentUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking)
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>Cargando...</div>
    );

  return currentUser ? (
    <Dashboard
      currentUser={currentUser}
      onLogout={() => {
          localStorage.removeItem("wb_token");
          setCurrentUser(null);
      }}
    />
  ) : (
    <Login onLoginSuccess={(user) => setCurrentUser(user)} />
  );
}

export default App;
