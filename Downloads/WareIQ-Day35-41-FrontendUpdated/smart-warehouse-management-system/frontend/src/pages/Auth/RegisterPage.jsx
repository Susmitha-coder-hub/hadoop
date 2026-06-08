import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User, UserPlus } from "lucide-react";
import { showToast } from "../../utils/toast";
import { useAuth } from "../../hooks/useAuth";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { APP_NAME } from "../../utils/constants";

const RegisterPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Staff");
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      showToast.error("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      showToast.error("Passwords do not match");
      return;
    }
    try {
      const result = await register({ name, email, password, role });
      if (result.error) {
        showToast.error(result.error || "Registration failed");
      } else {
        showToast.success(`Account created successfully! Welcome to ${APP_NAME}.`);
        navigate("/dashboard");
      }
    } catch (err) {
      showToast.error(`Something went wrong during registration with ${APP_NAME}`);
    }
  };

  const inputClass = "h-11 w-full rounded-md border border-border bg-surface px-3 text-sm font-semibold text-textPrimary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input label="Full Name" type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} icon={User} required />
        <Input label="Email Address" type="email" placeholder="john@wareiq.com" value={email} onChange={(e) => setEmail(e.target.value)} icon={Mail} required />
        <Input label="Password" type="password" placeholder="........" value={password} onChange={(e) => setPassword(e.target.value)} icon={Lock} required />
        <Input label="Confirm Password" type="password" placeholder="........" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} icon={Lock} required />
        <label className="block">
          <span className="text-sm font-bold text-textPrimary">Role</span>
          <select value={role} onChange={(e) => setRole(e.target.value)} className={"mt-2 " + inputClass}>
            <option value="Staff">Staff</option>
            <option value="Admin/Manager">Admin / Manager</option>
          </select>
        </label>
        <Button type="submit" className="w-full mt-2" isLoading={loading}>
          <UserPlus size={20} />
          Create Account
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
