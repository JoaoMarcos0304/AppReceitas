import { useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { EyeIcon, EyeSlashIcon, GithubLogoIcon, LinkedinLogoIcon } from '@phosphor-icons/react';
import { AUTOR, LINKS_AUTOR } from '../../app/creditos';
import { destinoAposLogin } from '../../app/redirect';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { Logo } from '../../components/Logo';
import { TextField } from '../../components/TextField';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useTituloDaPagina } from '../../hooks/useTituloDaPagina';
import { useUserStore } from '../../store/userStore';
import { validarNome, validarSenha } from '../../utils/validacao';
import { LoginColagem } from './LoginColagem';
import styles from './LoginPage.module.css';

export function LoginPage() {
  useTituloDaPagina('Entrar');
  const entrar = useUserStore((s) => s.entrar);
  const navigate = useNavigate();
  const { state } = useLocation();
  const desktop = useMediaQuery('(min-width: 1024px)');

  const [nome, setNome] = useState('');
  const [senha, setSenha] = useState('');
  const [tocado, setTocado] = useState({ nome: false, senha: false });
  const [senhaIncorreta, setSenhaIncorreta] = useState<string>();
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const nomeRef = useRef<HTMLInputElement>(null);
  const senhaRef = useRef<HTMLInputElement>(null);

  // Validação em tempo real, mas só depois do primeiro blur (ou de tentar entrar).
  const erroNome = tocado.nome ? validarNome(nome) : undefined;
  const erroSenha = tocado.senha ? (validarSenha(senha) ?? senhaIncorreta) : undefined;

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    setTocado({ nome: true, senha: true });

    if (validarNome(nome)) return nomeRef.current?.focus();
    if (validarSenha(senha)) return senhaRef.current?.focus();

    setEnviando(true);
    const resultado = await entrar(nome, senha);
    setEnviando(false);

    if (resultado.ok) {
      navigate(destinoAposLogin(state), { replace: true });
    } else {
      setSenhaIncorreta(`Essa senha não confere com o perfil de ${nome.trim()} neste navegador.`);
      senhaRef.current?.select();
    }
  }

  return (
    <div className={styles.pagina}>
      {desktop && <LoginColagem />}

      <div className={styles.lado}>
        <div className={styles.conteudo}>
          <Logo tamanho="grande" />

          <div className={styles.chamada}>
            <h1 className="display">
              Senta que a <em>mesa</em> tá posta.
            </h1>
            <p className={styles.sub}>Primeira vez? Escolha um nome e uma senha, e o lugar é seu.</p>
          </div>

          <form className={styles.form} onSubmit={enviar} noValidate>
            <TextField
              ref={nomeRef}
              rotulo="Nome"
              name="nome"
              autoComplete="username"
              autoCapitalize="words"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              onBlur={() => setTocado((t) => ({ ...t, nome: true }))}
              erro={erroNome}
            />
            <TextField
              ref={senhaRef}
              rotulo="Senha"
              name="senha"
              type={mostrarSenha ? 'text' : 'password'}
              autoComplete="current-password"
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value);
                setSenhaIncorreta(undefined);
              }}
              onBlur={() => setTocado((t) => ({ ...t, senha: true }))}
              erro={erroSenha}
              dica="Pelo menos 6 caracteres."
              acao={
                <IconButton
                  rotulo="Mostrar senha"
                  aria-pressed={mostrarSenha}
                  icone={mostrarSenha ? <EyeSlashIcon /> : <EyeIcon />}
                  onClick={() => setMostrarSenha((v) => !v)}
                />
              }
            />
            <Button type="submit" variante="destaque" tamanho="lg" larguraTotal aria-busy={enviando || undefined}>
              {enviando ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>
        </div>

        <footer className={styles.rodape}>
          <p>Seus dados ficam só neste navegador. A senha é uma trava local, não uma conta.</p>
          <div className={styles.assinatura}>
            <span>feito por {AUTOR}</span>
            <a
              href={LINKS_AUTOR.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.social}
              aria-label={`GitHub de ${AUTOR}`}
            >
              <GithubLogoIcon aria-hidden="true" />
            </a>
            <a
              href={LINKS_AUTOR.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.social}
              aria-label={`LinkedIn de ${AUTOR}`}
            >
              <LinkedinLogoIcon aria-hidden="true" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
