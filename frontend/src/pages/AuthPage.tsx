import { useMutation } from "@apollo/client/react";
import { type SubmitEvent, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { saveToken } from "../apollo";
import { ErrorMessage } from "../components/Feedback";
import Field, { type FieldChange } from "../components/Field";
import { LOGIN, REGISTER } from "../graphql";

const emptyForm = { name: "", email: "", password: "" };
type Form = typeof emptyForm;

function validate({ name, email, password }: Form, isRegister: boolean) {
  const errors: Partial<Form> = {}; // one optional message per field
  if (isRegister && !name.trim()) errors.name = "Enter your name";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Enter your password";
  else if (isRegister && password.length < 8) errors.password = "Use at least 8 characters";
  return errors;
}

// One page for both login and register, because the forms are almost the same
export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [submit, { loading, error, reset }] = useMutation(isRegister ? REGISTER : LOGIN);
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const field = (name: keyof Form) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e: FieldChange) => setForm({ ...form, [name]: e.target.value }),
  });

  function switchMode() {
    setIsRegister(!isRegister);
    setErrors({});
    reset(); // clear the old server error
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const found = validate(form, isRegister);
    setErrors(found);
    if (Object.keys(found).length) return;

    const { name, email, password } = form;
    try {
      const { data } = await submit({
        variables: isRegister ? { name, email, password } : { email, password },
      });
      const result = data?.registerUser ?? data?.loginUser;
      if (!result) return;
      saveToken(result.token);
      navigate("/", { replace: true });
    } catch {
      // the "error" value from useMutation is shown in the form
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col justify-between gap-8 bg-ink p-6 text-white md:p-12">
        <p className="text-xl font-bold">Taskbook</p>
        <p className="max-w-sm text-3xl leading-tight font-bold md:text-5xl">
          Write it down. Get it done.
        </p>
        {/* Decoration in the three status colours */}
        <div className="flex h-3 max-w-sm overflow-hidden rounded-full" aria-hidden="true">
          <span className="w-1/2 bg-[#3fa79f]" />
          <span className="w-1/4 bg-sun" />
          <span className="w-1/4 bg-line" />
        </div>
      </section>

      <main className="flex items-center justify-center p-6 md:p-12">
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm space-y-5">
          <h1 className="text-2xl font-bold">{isRegister ? "Create your account" : "Log in"}</h1>

          {params.get("expired") && !error && (
            <p role="status" className="rounded-lg bg-sun/25 px-4 py-3">
              Your session is no longer valid. Log in again to continue.
            </p>
          )}
          {error && <ErrorMessage error={error} />}

          {isRegister && <Field label="Name" autoComplete="name" maxLength={100} {...field("name")} />}
          <Field label="Email" type="email" autoComplete="email" {...field("email")} />
          <Field
            label="Password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            {...field("password")}
          />

          <button disabled={loading} className="btn-primary w-full">
            {loading ? "Please wait…" : isRegister ? "Create account" : "Log in"}
          </button>
          <p className="text-muted">
            {isRegister ? "Already have an account? " : "New here? "}
            <button type="button" onClick={switchMode} className="font-semibold text-brand underline">
              {isRegister ? "Log in" : "Create an account"}
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}
