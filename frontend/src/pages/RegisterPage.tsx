import { FormEvent, useState } from "react";
import { ArrowLeft, Leaf } from "lucide-react";
import { api } from "../api";

type Props = {
  onRegistered: (email: string) => void;
  onBack: () => void;
  onSwitch: () => void;
};

export function RegisterPage(props: Props) {
  const { onRegistered, onBack, onSwitch } = props;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: FormEvent) {
    event.preventDefault();
    console.info("[Register] Envio do formulário iniciado", {
      nameLength: name.trim().length,
      email: email.trim(),
      passwordLength: password.length,
      confirmationMatches: password === passwordConfirmation,
    });
    setLoading(true);
    setError("");

    if (password !== passwordConfirmation) {
      console.warn("[Register] Validação interrompida: senhas diferentes");
      setError("As senhas não coincidem.");
      setLoading(false);
      return;
    }

    try {
      console.info("[Register] Enviando cadastro para a API");
      await api.register({ name, email, password });
      console.info("[Register] Cadastro concluído com sucesso");
      onRegistered(email);
    } catch (registerError) {
      console.error("[Register] Falha ao criar conta", registerError);
      setError((registerError as Error).message);
    } finally {
      console.info("[Register] Finalizando estado de carregamento");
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
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-2xl bg-leaf p-2.5 text-white">
              <Leaf size={21} />
            </div>
            <div className="text-xl font-bold">
              Nutri<span className="text-leaf">Receita</span>
            </div>
          </div>
          <h1 className="text-2xl font-bold">Crie sua conta</h1>
          <p className="mt-2 text-sm text-slate-500">
            Salve suas receitas e acompanhe sua alimentação.
          </p>
          <form className="mt-7 space-y-4" onSubmit={handleRegister}>
            <label className="field">
              <span>Nome</span>
              <input
                className="w-full"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seu nome"
              />
            </label>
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
                minLength={6}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo de 6 caracteres"
              />
            </label>
            <label className="field">
              <span>Confirmar senha</span>
              <input
                className="w-full"
                required
                minLength={6}
                type="password"
                value={passwordConfirmation}
                onChange={(event) =>
                  setPasswordConfirmation(event.target.value)
                }
                placeholder="Digite a senha novamente"
              />
            </label>
            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              className="btn-primary w-full justify-center py-3"
              disabled={loading}
            >
              {loading ? "Criando conta..." : "Criar minha conta"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            Já possui uma conta?{" "}
            <button className="font-semibold text-leaf" onClick={onSwitch}>
              Entrar
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
