import { useState } from "react";
import type { FormEvent } from "react";
import AppBar from "@mui/material/AppBar";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { getApiError, login as loginApi } from "./api/carApi";
import CarList from "./components/CarList";
import type { UserSession } from "./types";

function Login({ onLogin }: { onLogin: (user: UserSession) => void }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      onLogin(await loginApi(username, password));
    } catch (loginError) {
      setError(getApiError(loginError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper component="form" onSubmit={submit} sx={{ p: 4 }}>
        <Typography variant="overline" color="primary">Laboratory work 15</Typography>
        <Typography variant="h4" component="h1" gutterBottom>Sign in to Car Shop</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Manage the shared car database.</Typography>
        <Stack spacing={2}>
          <TextField label="Username" value={username} onChange={(event) => setUsername(event.target.value)} />
          <TextField label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <Button type="submit" variant="contained" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
          <Typography variant="caption">Demo accounts: admin/admin or user/user</Typography>
        </Stack>
      </Paper>
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={3000}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        onClose={() => setError("")}
      >
        <Alert severity="error" onClose={() => setError("")} sx={{ width: "100%" }}>{error}</Alert>
      </Snackbar>
    </Container>
  );
}

export default function App() {
  const [user, setUser] = useState<UserSession | null>(() => {
    try { return JSON.parse(sessionStorage.getItem("lab15-session") || "null") as UserSession | null; }
    catch { return null; }
  });

  function handleLogin(session: UserSession) {
    sessionStorage.setItem("lab15-session", JSON.stringify(session));
    setUser(session);
  }

  function handleLogout() {
    sessionStorage.removeItem("lab15-session");
    setUser(null);
  }

  return user ? (
    <>
      <AppBar position="static">
        <Toolbar className="toolbar">
          <Typography variant="h6" component="div">Car Shop</Typography>
          <div className="account">
            <Typography variant="body2">{user.username} ({user.role.toLowerCase()})</Typography>
            <Button color="inherit" onClick={handleLogout}>Log out</Button>
          </div>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <CarList user={user} />
      </Container>
    </>
  ) : <Login onLogin={handleLogin} />;
}
