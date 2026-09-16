import { FormEvent, useState } from "react";
import { ArrowLeft, Leaf } from "lucide-react";
import { api } from "../api";

type Props = {
  onSuccess: (token: string) => void;
  onBack: () => void;
  onSwitch: () => void;
};

export function LoginPage({ onSuccess, onBack, onSwitch }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await api.login({ email, password });
      localStorage.setItem("nutrireceita_token", result.token);
      onSuccess(result.token);
    } catch (loginError) {
      setError((loginError as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6 py-10">
      <div className="w-full max-w-md">
        <button
          className="mb-8 flex items-center gap-2 text-sm text-slate-500 hover:text-leaf"
          onClick={onBack}
        >
          <ArrowLeft size={16} /> Voltar para início
        </button>
        <div className="card p-8">
          <AuthBrand />
          <h1 className="text-2xl font-bold">Bem-vinda de volta</h1>
          <p className="mt-2 text-sm text-slate-500">
            Entre para acessar suas receitas.
          </p>
          <form className="mt-7 space-y-4" onSubmit={handleLogin}>
            <label className="field">
              <span>E-mail</span>
              <input
                className="w-full"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@email.com"
              />
            </label>
            <label className="field">
              <span>Senha</span>
              <input
                className="w-full"
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Sua senha"
              />
            </label>
            {error && <AuthError message={error} />}
            <button
              className="btn-primary w-full justify-center py-3"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            Ainda não possui uma conta?{" "}
            <button className="font-semibold text-leaf" onClick={onSwitch}>
              Criar conta
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function AuthBrand() {
  return (
    <div className="mb-7 flex items-center gap-3">
      <div className="rounded-2xl bg-leaf p-2.5 text-white">
        <Leaf size={21} />
      </div>
      <div className="text-xl font-bold">
        Nutri<span className="text-leaf">Receita</span>
      </div>
    </div>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}
