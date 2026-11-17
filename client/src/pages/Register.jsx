// Sign-up page: name, email and password form.

import { Link } from "react-router-dom";
import { Button } from "../components/Button.jsx";
import { Input } from "../components/Input.jsx";
import { Notice } from "../components/Notice.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useForm } from "../hooks/useForm.js";
import { VALIDATION } from "../utils/constants.js";
import { validateRegister } from "../utils/validation.js";

export default function Register() {
  const { register } = useAuth();
  const { values, errors, submitError, isSubmitting, handleChange, handleSubmit } = useForm({
    initialValues: { name: "", email: "", password: "" },
    validate: validateRegister,
    onSubmit: register,
  });

  return (
    <>
      <h1>Create your account</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Notice message={submitError} />
        <Input
          label="Name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
        />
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
          label={`Password (min ${VALIDATION.PASSWORD_MIN_LENGTH} characters)`}
          name="password"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" isLoading={isSubmitting}>
          Create account
        </Button>
      </form>
      <p className="auth__switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </>
  );
}
