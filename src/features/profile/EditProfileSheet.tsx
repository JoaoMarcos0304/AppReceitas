import { useId, useState, type FormEvent } from 'react';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Sheet } from '../../components/Sheet';
import { TextField } from '../../components/TextField';
import { useToast } from '../../hooks/useToast';
import { useUserStore, type Usuario } from '../../store/userStore';
import { ehUrlDeAvatarValida } from '../../utils/avatar';
import { validarNome, validarSenha } from '../../utils/validacao';
import styles from './EditProfileSheet.module.css';

type Rascunho = { foto: string; nome: string; novaSenha: string; senhaAtual: string };
type Erros = Partial<Record<keyof Rascunho, string>>;

const rascunhoDe = (u: Usuario): Rascunho => ({ foto: u.avatar ?? '', nome: u.nome, novaSenha: '', senhaAtual: '' });

export function EditProfileSheet({ aberto, onFechar, usuario }: { aberto: boolean; onFechar: () => void; usuario: Usuario }) {
  const atualizarPerfil = useUserStore((s) => s.atualizarPerfil);
  const toast = useToast();
  const idForm = useId();

  const [rascunho, setRascunho] = useState<Rascunho>(() => rascunhoDe(usuario));
  const [erros, setErros] = useState<Erros>({});
  const [statusFoto, setStatusFoto] = useState<{ url: string; status: 'ok' | 'erro' } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [abertoAntes, setAbertoAntes] = useState(aberto);

  // Ao abrir, o formulário parte do perfil atual.
  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto);
    if (aberto) {
      setRascunho(rascunhoDe(usuario));
      setErros({});
      setStatusFoto(null);
    }
  }

  const foto = rascunho.foto.trim();
  const fotoValida = ehUrlDeAvatarValida(foto);
  const fotoFalhou = fotoValida && statusFoto?.url === foto && statusFoto.status === 'erro';
  const pedeSenhaAtual = rascunho.nome.trim() !== usuario.nome || rascunho.novaSenha.length > 0;

  const mudar = (campo: keyof Rascunho, valor: string) => {
    setRascunho((r) => ({ ...r, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (salvando) return;

    const novosErros: Erros = {
      foto: foto && !fotoValida ? 'Use um link que comece com http:// ou https://.' : undefined,
      nome: validarNome(rascunho.nome),
      novaSenha: rascunho.novaSenha ? validarSenha(rascunho.novaSenha) : undefined,
      senhaAtual: pedeSenhaAtual && !rascunho.senhaAtual ? 'Confirme com a senha atual.' : undefined,
    };
    if (Object.values(novosErros).some(Boolean)) {
      setErros(novosErros);
      return;
    }

    setSalvando(true);
    const resultado = await atualizarPerfil({
      nome: rascunho.nome,
      avatar: foto || null,
      novaSenha: rascunho.novaSenha || undefined,
      senhaAtual: rascunho.senhaAtual || undefined,
    });
    setSalvando(false);

    if (resultado.ok) {
      toast('Perfil atualizado');
      onFechar();
    } else if (resultado.erro === 'senha-incorreta') {
      setErros({ senhaAtual: 'A senha atual não confere.' });
    } else if (resultado.erro === 'nome-em-uso') {
      setErros({ nome: 'Já existe um perfil com esse nome neste navegador.' });
    }
  }

  return (
    <Sheet
      aberto={aberto}
      onFechar={onFechar}
      titulo="Editar perfil"
      desktop="modal"
      rodape={
        <>
          <Button variante="secundario" onClick={onFechar}>
            Cancelar
          </Button>
          <Button type="submit" form={idForm} aria-busy={salvando || undefined}>
            {salvando ? 'Salvando…' : 'Salvar perfil'}
          </Button>
        </>
      }
    >
      <form id={idForm} className={styles.form} onSubmit={salvar} noValidate>
        <div className={styles.foto}>
          <Avatar
            nome={rascunho.nome || usuario.nome}
            url={fotoValida ? foto : null}
            tamanho="lg"
            onStatus={(status) => setStatusFoto({ url: foto, status })}
          />
          <div className={styles.fotoCampos}>
            <TextField
              rotulo="Link da foto"
              type="url"
              inputMode="url"
              placeholder="https://…"
              autoComplete="off"
              value={rascunho.foto}
              onChange={(e) => mudar('foto', e.target.value)}
              erro={erros.foto}
              dica={
                fotoFalhou
                  ? 'Não deu para carregar essa imagem. Você pode salvar mesmo assim.'
                  : 'Copie o endereço de uma imagem no navegador e cole aqui.'
              }
            />
            {rascunho.foto && (
              <Button variante="fantasma" className={styles.remover} onClick={() => mudar('foto', '')}>
                Remover foto
              </Button>
            )}
          </div>
        </div>

        <TextField
          rotulo="Nome"
          autoComplete="username"
          value={rascunho.nome}
          onChange={(e) => mudar('nome', e.target.value)}
          erro={erros.nome}
        />
        <TextField
          rotulo="Nova senha"
          type="password"
          autoComplete="new-password"
          value={rascunho.novaSenha}
          onChange={(e) => mudar('novaSenha', e.target.value)}
          erro={erros.novaSenha}
          dica="Deixe em branco para manter a atual."
        />
        {pedeSenhaAtual && (
          <TextField
            rotulo="Senha atual"
            type="password"
            autoComplete="current-password"
            value={rascunho.senhaAtual}
            onChange={(e) => mudar('senhaAtual', e.target.value)}
            erro={erros.senhaAtual}
            dica="Para trocar nome ou senha, confirme a senha atual."
          />
        )}
      </form>
    </Sheet>
  );
}
