// Login page: email and password form.

import { Link } from "react-router-dom";
import { Button } from "../components/Button.jsx";
import { Input } from "../components/Input.jsx";
import { Notice } from "../components/Notice.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useForm } from "../hooks/useForm.js";
import { validateLogin } from "../utils/validation.js";

export default function Login() {
  const { login } = useAuth();
  const { values, errors, submitError, isSubmitting, handleChange, handleSubmit } = useForm({
    initialValues: { email: "", password: "" },
    validate: validateLogin,
    onSubmit: login,
  });

  return (
    <>
      <h1>Welcome back</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Notice message={submitError} />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" isLoading={isSubmitting}>
          Log in
        </Button>
      </form>
      <p className="auth__switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </>
  );
}
