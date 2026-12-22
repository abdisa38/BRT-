import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { api } from "./service";
import { useStore } from "./state";

export const phonePattern = "(0|\\+251)[79][0-9]{8}";
export default function Account() {
  const register = useLocation().pathname === "/register",
    navigate = useNavigate(),
    { run, busy, t } = useStore(),
    [visible, set] = useState(false);
  const title = register ? t("Create account", "መለያ ይፍጠሩ") : t("Sign in", "ግባ");
  return (
    <section className="box form-page stack">
      <h2>{title}</h2>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          run(
            () =>
              api.auth(register ? "register" : "login", {
                phone: String(f.get("phone")),
                password: String(f.get("password")),
                name: register ? String(f.get("name")) : undefined,
              }),
            () => navigate("/"),
          );
        }}
      >
        {register && (
          <label>
            {t("Full name", "ሙሉ ስም")}
            <input name="name" pattern=".*\S.*" required maxLength={60} autoComplete="name" />
          </label>
        )}
        <label>
          {t("Phone number", "ስልክ ቁጥር")}
          <input
            type="tel"
            pattern={phonePattern}
            name="phone"
            autoComplete="tel"
            placeholder="0912345678"
            required
          />
        </label>
        <label>
          {t("Password", "የይለፍ ቃል")}
          <input
            name="password"
            type={visible ? "text" : "password"}
            required
            minLength={12}
            placeholder={t("At least 12 characters", "ቢያንስ 12 ፊደላት")}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={visible} onChange={() => set(!visible)} />
          {t("Show password", "የይለፍ ቃል አሳይ")}
        </label>
        <button className="primary" disabled={busy}>
          {title}
        </button>
      </form>
      <Link className="link text-center" to={register ? "/login" : "/register"}>
        {register
          ? t("Already registered? Sign in", "ግባ")
          : t("New here? Create account", "መለያ ይፍጠሩ")}
      </Link>
    </section>
  );
}
