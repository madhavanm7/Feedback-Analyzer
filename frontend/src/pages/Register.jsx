import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService, setAuthData } from "../services/auth";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [org, setOrg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await authService.register({
        fullName: name,
        email,
        password,
        organizationName: org,
      });
      setAuthData(
        response.data.accessToken,
        response.data.refreshToken,
        response.data.user
      );
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-left">
        <h1 className="font-mono font-bold text-display text-paper text-balance">
          Create your workspace
        </h1>
        <p className="mt-2 text-sm text-mute">
          Set up your organization so your team can analyze feedback together.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-sm bg-alert/10 border border-alert/20 text-alert text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Organization name"
          value={org}
          onChange={(e) => setOrg(e.target.value)}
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
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="text-sm text-mute text-center">
        Already have an account?{" "}
        <a
          href="/auth/login"
          className="text-signal hover:underline"
          onClick={(e) => {
            e.preventDefault();
            navigate("/auth/login");
          }}
        >
          Sign in
        </a>
      </p>
    </div>
  );
}
