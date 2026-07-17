/**
 * ============================================================
 * YNEVA
 * Pesquisa Global de Classificadores
 * Arquivo: editor.js
 * ============================================================
 *
 * Responsável por abrir o classificador em um editor amplo,
 * permitir sua edição e encaminhar o usuário para a tela
 * oficial de salvamento do eproc.
 */

(function () {
    'use strict';

    const ID_EDITOR = 'efis-editor-classificador';
    const ID_ESTILOS = 'yneva-estilos-editor';

    let classificadorAberto = null;
    let nomeOriginal = '';
    let conteudoOriginal = '';

    function obterConteudo(classificador) {
        return String(
            classificador.FiltroPalavras ||
            classificador.PromptLlmPromptVersao ||
            ''
        );
    }

    function obterLinkEdicao(classificador) {
        if (
            !classificador ||
            !Array.isArray(classificador.col_acoes) ||
            !classificador.col_acoes[0]
        ) {
            return null;
        }

        try {
            return new URL(
                classificador.col_acoes[0],
                window.location.href
            ).toString();
        } catch (erro) {
            console.warn(
                '[YNEVA] Não foi possível montar a URL de edição.',
                erro
            );

            return null;
        }
    }

    function adicionarEstilos() {
        if (document.getElementById(ID_ESTILOS)) {
            return;
        }

        const estilos = document.createElement('style');

        estilos.id = ID_ESTILOS;

        estilos.textContent = `
            #${ID_EDITOR} {
                position: fixed;
                inset: 0;
                z-index: 2147483647;

                display: flex;
                flex-direction: column;

                padding: 22px;

                box-sizing: border-box;

                background:
                    linear-gradient(
                        135deg,
                        #f8f7ff 0%,
                        #ffffff 55%,
                        #fff8fc 100%
                    );

                color: #252334;

                font-family:
                    Arial,
                    Helvetica,
                    sans-serif;
            }

            #${ID_EDITOR} * {
                box-sizing: border-box;
            }

            .yneva-editor-cabecalho {
                display: flex;
                align-items: center;

                margin-bottom: 18px;
                padding: 18px 20px;

                border: 1px solid #e7e1ff;
                border-radius: 16px;

                background: rgba(255, 255, 255, 0.92);

                box-shadow:
                    0 8px 26px rgba(80, 55, 160, 0.08);
            }

            .yneva-editor-identidade {
                display: flex;
                align-items: center;
                gap: 14px;
            }

            .yneva-editor-simbolo {
                display: flex;
                align-items: center;
                justify-content: center;

                width: 52px;
                height: 52px;

                flex: 0 0 52px;

                border-radius: 14px;

                background:
                    linear-gradient(
                        135deg,
                        #8e7bff 0%,
                        #f77db9 100%
                    );

                color: #ffffff;
                font-size: 26px;
                font-weight: 800;

                box-shadow:
                    0 7px 18px rgba(126, 92, 245, 0.22);
            }

            .yneva-editor-titulo {
                margin: 0 0 5px;

                color: #5f42df;
                font-size: 21px;
                font-weight: 700;
            }

            .yneva-editor-subtitulo {
                margin: 0;

                color: #6e6d7c;
                font-size: 13px;
            }

            .yneva-editor-corpo {
                display: flex;
                flex: 1;
                min-height: 0;
                flex-direction: column;
                gap: 14px;

                padding: 20px;

                border: 1px solid #e9e5f5;
                border-radius: 16px;

                background: rgba(255, 255, 255, 0.94);

                box-shadow:
                    0 8px 26px rgba(69, 56, 116, 0.07);
            }

            .yneva-editor-grupo {
                display: flex;
                flex-direction: column;
                gap: 7px;
            }

            .yneva-editor-grupo-conteudo {
                flex: 1;
                min-height: 0;
            }

            .yneva-editor-rotulo {
                color: #353342;
                font-size: 13px;
                font-weight: 700;
            }

            #efis-editor-nome {
                width: 100%;
                min-height: 44px;

                padding: 0 13px;

                border: 1px solid #dcd6f1;
                border-radius: 10px;
                outline: none;

                background: #ffffff;

                color: #292735;
                font-size: 14px;

                transition:
                    border-color 0.2s ease,
                    box-shadow 0.2s ease;
            }

            #efis-editor-nome:focus {
                border-color: #8e7bff;

                box-shadow:
                    0 0 0 3px rgba(142, 123, 255, 0.14);
            }

            #efis-editor-conteudo {
                width: 100%;
                flex: 1;
                min-height: 280px;

                padding: 16px;

                border: 1px solid #dcd6f1;
                border-radius: 12px;
                outline: none;

                resize: none;

                background: #fcfcff;

                color: #292735;

                font-family:
                    Consolas,
                    Monaco,
                    "Courier New",
                    monospace;

                font-size: 14px;
                line-height: 1.6;

                transition:
                    border-color 0.2s ease,
                    box-shadow 0.2s ease;
            }

            #efis-editor-conteudo:focus {
                border-color: #8e7bff;

                background: #ffffff;

                box-shadow:
                    0 0 0 3px rgba(142, 123, 255, 0.14);
            }

            .yneva-editor-rodape {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 16px;

                margin-top: 2px;
                padding-top: 14px;

                border-top: 1px solid #eeeaf7;
            }

            #efis-editor-status {
                color: #686675;
                font-size: 13px;
            }

            #efis-editor-status[data-tipo="alterado"] {
                color: #a05b00;
                font-weight: 700;
            }

            #efis-editor-status[data-tipo="sucesso"] {
                color: #18834a;
                font-weight: 700;
            }

            #efis-editor-status[data-tipo="erro"] {
                color: #c53a45;
                font-weight: 700;
            }

            .yneva-editor-acoes {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 9px;
            }

            .yneva-editor-botao {
                min-height: 41px;
                padding: 0 16px;

                border-radius: 10px;

                font-size: 13px;
                font-weight: 700;

                cursor: pointer;

                transition:
                    transform 0.2s ease,
                    border-color 0.2s ease,
                    background-color 0.2s ease,
                    box-shadow 0.2s ease;
            }

            .yneva-editor-botao-secundario {
                border: 1px solid #d8d2ed;

                background: #ffffff;

                color: #555263;
            }

            .yneva-editor-botao-secundario:hover {
                border-color: #a998f7;
                background: #faf8ff;
            }

            .yneva-editor-botao-principal {
                border: 0;

                background:
                    linear-gradient(
                        135deg,
                        #7657f6 0%,
                        #ad5bec 100%
                    );

                color: #ffffff;

                box-shadow:
                    0 6px 16px rgba(118, 87, 246, 0.24);
            }

            .yneva-editor-botao-principal:hover:not(:disabled) {
                transform: translateY(-1px);

                box-shadow:
                    0 8px 20px rgba(118, 87, 246, 0.32);
            }

            .yneva-editor-botao-principal:disabled {
                background: #d4d0df;
                color: #8b8894;

                box-shadow: none;

                cursor: not-allowed;
            }

            .yneva-editor-botao-fechar {
                border: 1px solid #d8d2ed;

                background: #ffffff;

                color: #555263;
            }

            .yneva-editor-botao-fechar:hover {
                border-color: #a998f7;
                background: #faf8ff;
            }

            @media (max-width: 760px) {
                #${ID_EDITOR} {
                    padding: 10px;
                }

                .yneva-editor-cabecalho {
                    padding: 14px;
                }

                .yneva-editor-rodape {
                    align-items: stretch;
                    flex-direction: column;
                }

                .yneva-editor-acoes {
                    width: 100%;
                    flex-wrap: wrap;
                }

                .yneva-editor-botao {
                    flex: 1;
                }
            }
        `;

        document.head.appendChild(estilos);
    }

    function atualizarStatus(texto, tipo) {
        const status = document.getElementById(
            'efis-editor-status'
        );

        if (!status) {
            return;
        }

        status.textContent = texto;

        if (tipo) {
            status.dataset.tipo = tipo;
        } else {
            delete status.dataset.tipo;
        }
    }

    function fechar() {
        const editor = document.getElementById(
            ID_EDITOR
        );

        if (editor) {
            editor.remove();
        }

        document.body.style.overflow = '';

        classificadorAberto = null;
        nomeOriginal = '';
        conteudoOriginal = '';
    }

    function houveAlteracao() {
        const campoNome = document.getElementById(
            'efis-editor-nome'
        );

        const campoConteudo = document.getElementById(
            'efis-editor-conteudo'
        );

        if (!campoNome || !campoConteudo) {
            return false;
        }

        return (
            campoNome.value !== nomeOriginal ||
            campoConteudo.value !== conteudoOriginal
        );
    }

    function atualizarEstadoEdicao() {
        const botaoSalvar = document.getElementById(
            'efis-editor-salvar'
        );

        const alterado = houveAlteracao();

        if (botaoSalvar) {
            botaoSalvar.disabled = !alterado;
        }

        if (alterado) {
            atualizarStatus(
                'Alterações ainda não salvas.',
                'alterado'
            );
        } else {
            atualizarStatus(
                'Conteúdo carregado da base sincronizada.'
            );
        }
    }

    async function copiarConteudo() {
        const campoConteudo = document.getElementById(
            'efis-editor-conteudo'
        );

        if (!campoConteudo) {
            return;
        }

        try {
            await navigator.clipboard.writeText(
                campoConteudo.value
            );

            atualizarStatus(
                'Conteúdo copiado para a área de transferência.',
                'sucesso'
            );
        } catch (erro) {
            console.error(
                '[YNEVA] Não foi possível copiar o conteúdo.',
                erro
            );

            atualizarStatus(
                'Não foi possível copiar o conteúdo.',
                'erro'
            );
        }
    }

    async function encaminharParaSalvamento() {
        const campoNome = document.getElementById(
            'efis-editor-nome'
        );

        const campoConteudo = document.getElementById(
            'efis-editor-conteudo'
        );

        const botaoSalvar = document.getElementById(
            'efis-editor-salvar'
        );

        if (
            !classificadorAberto ||
            !campoNome ||
            !campoConteudo
        ) {
            return;
        }

        const linkEdicao = obterLinkEdicao(
            classificadorAberto
        );

        if (!linkEdicao) {
            atualizarStatus(
                'Não foi possível localizar a tela de edição no eproc.',
                'erro'
            );

            return;
        }

        try {
            if (botaoSalvar) {
                botaoSalvar.disabled = true;
                botaoSalvar.textContent = 'Preparando...';
            }

            await navigator.clipboard.writeText(
                campoConteudo.value
            );

            classificadorAberto.Nome =
                campoNome.value.trim();

            classificadorAberto.FiltroPalavras =
                campoConteudo.value;

            atualizarStatus(
                'Conteúdo copiado. A tela oficial de edição será aberta.',
                'sucesso'
            );

            window.open(
                linkEdicao,
                '_blank',
                'noopener'
            );

            nomeOriginal = campoNome.value;
            conteudoOriginal = campoConteudo.value;
        } catch (erro) {
            console.error(
                '[YNEVA] Não foi possível preparar o salvamento.',
                erro
            );

            atualizarStatus(
                'Não foi possível preparar o salvamento.',
                'erro'
            );
        } finally {
            if (botaoSalvar) {
                botaoSalvar.textContent =
                    'Salvar no eproc';

                botaoSalvar.disabled =
                    !houveAlteracao();
            }
        }
    }

    function abrir(classificador) {
        if (!classificador) {
            console.warn(
                '[YNEVA] Nenhum classificador foi informado ao editor.'
            );

            return;
        }

        fechar();
        adicionarEstilos();

        classificadorAberto = classificador;

        nomeOriginal = String(
            classificador.Nome || ''
        );

        conteudoOriginal =
            obterConteudo(classificador);

        const editor = document.createElement(
            'section'
        );

        editor.id = ID_EDITOR;

        editor.innerHTML = `
            <header class="yneva-editor-cabecalho">
                <div class="yneva-editor-identidade">
                    <div
                        class="yneva-editor-simbolo"
                        aria-hidden="true"
                    >
                        Y
                    </div>

                    <div>
                        <h1 class="yneva-editor-titulo">
                            Editor de Classificador
                        </h1>

                        <p class="yneva-editor-subtitulo">
                            Visualize e edite o conteúdo em uma área ampla.
                        </p>
                    </div>
                </div>
            </header>

            <main class="yneva-editor-corpo">
                <div class="yneva-editor-grupo">
                    <label
                        for="efis-editor-nome"
                        class="yneva-editor-rotulo"
                    >
                        Nome do classificador
                    </label>

                    <input
                        type="text"
                        id="efis-editor-nome"
                    >
                </div>

                <div
                    class="
                        yneva-editor-grupo
                        yneva-editor-grupo-conteudo
                    "
                >
                    <label
                        for="efis-editor-conteudo"
                        class="yneva-editor-rotulo"
                    >
                        Conteúdo do classificador
                    </label>

                    <textarea
                        id="efis-editor-conteudo"
                        spellcheck="false"
                    ></textarea>
                </div>

                <footer class="yneva-editor-rodape">
                    <span id="efis-editor-status">
                        Conteúdo carregado da base sincronizada.
                    </span>

                    <div class="yneva-editor-acoes">
                        <button
                            type="button"
                            id="efis-editor-copiar"
                            class="
                                yneva-editor-botao
                                yneva-editor-botao-secundario
                            "
                        >
                            Copiar conteúdo
                        </button>

                        <button
                            type="button"
                            id="efis-editor-salvar"
                            class="
                                yneva-editor-botao
                                yneva-editor-botao-principal
                            "
                            disabled
                        >
                            Salvar no eproc
                        </button>

                        <button
                            type="button"
                            id="efis-editor-fechar"
                            class="
                                yneva-editor-botao
                                yneva-editor-botao-fechar
                            "
                        >
                            Fechar
                        </button>
                    </div>
                </footer>
            </main>
        `;

        document.body.appendChild(editor);
        document.body.style.overflow = 'hidden';

        const campoNome = document.getElementById(
            'efis-editor-nome'
        );

        const campoConteudo = document.getElementById(
            'efis-editor-conteudo'
        );

        const botaoFechar = document.getElementById(
            'efis-editor-fechar'
        );

        const botaoCopiar = document.getElementById(
            'efis-editor-copiar'
        );

        const botaoSalvar = document.getElementById(
            'efis-editor-salvar'
        );

        if (campoNome) {
            campoNome.value = nomeOriginal;

            campoNome.addEventListener(
                'input',
                atualizarEstadoEdicao
            );
        }

        if (campoConteudo) {
            campoConteudo.value =
                conteudoOriginal;

            campoConteudo.addEventListener(
                'input',
                atualizarEstadoEdicao
            );

            campoConteudo.focus();
        }

        if (botaoFechar) {
            botaoFechar.addEventListener(
                'click',
                fechar
            );
        }

        if (botaoCopiar) {
            botaoCopiar.addEventListener(
                'click',
                copiarConteudo
            );
        }

        if (botaoSalvar) {
            botaoSalvar.addEventListener(
                'click',
                encaminharParaSalvamento
            );
        }

        console.log(
            '[YNEVA] Editor aberto para:',
            classificador.Nome
        );
    }

    document.addEventListener(
        'keydown',
        function (evento) {
            if (
                evento.key === 'Escape' &&
                document.getElementById(
                    ID_EDITOR
                )
            ) {
                fechar();
            }
        }
    );

    window.EFisEditorClassificadores = {
        abrir,
        fechar,

        obterClassificadorAberto() {
            return classificadorAberto;
        }
    };

    console.log(
        '[YNEVA] Editor de classificadores carregado.'
    );
})();