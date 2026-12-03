import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService, setAuthData } from "../services/auth";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await authService.login({ email, password });
      setAuthData(
        response.data.accessToken,
        response.data.refreshToken,
        response.data.user
      );
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-left">
        <h1 className="font-mono font-bold text-display text-paper text-balance">
          Sign in to Feedback Analyzer
        </h1>
        <p className="mt-2 text-sm text-mute">
          Connect your feedback sources and turn raw comments into assigned,
          prioritized work.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-sm bg-alert/10 border border-alert/20 text-alert text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" variant="primary" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="text-sm text-mute text-center">
        Don't have an account?{" "}
        <a
          href="/auth/register"
          className="text-signal hover:underline"
          onClick={(e) => {
            e.preventDefault();
            navigate("/auth/register");
          }}
        >
          Create one
        </a>
      </p>
    </div>
  );
}
