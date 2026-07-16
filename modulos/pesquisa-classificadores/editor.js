/**
 * ============================================================
 * E-Fis+
 * Pesquisa Global de Classificadores
 * Arquivo: editor.js
 * ============================================================
 *
 * Responsável por abrir o classificador em um editor
 * amplo, sobrepondo o restante da página.
 */

(function () {
    'use strict';

    const ID_EDITOR = 'efis-editor-classificador';

    let classificadorAberto = null;

    function obterConteudo(classificador) {
        return String(
            classificador.FiltroPalavras ||
            classificador.PromptLlmPromptVersao ||
            ''
        );
    }

    function fechar() {
        const editor = document.getElementById(ID_EDITOR);

        if (editor) {
            editor.remove();
        }

        document.body.style.overflow = '';

        classificadorAberto = null;
    }

    async function copiarConteudo() {
        const campoConteudo = document.getElementById(
            'efis-editor-conteudo'
        );

        const status = document.getElementById(
            'efis-editor-status'
        );

        if (!campoConteudo) {
            return;
        }

        try {
            await navigator.clipboard.writeText(
                campoConteudo.value
            );

            if (status) {
                status.textContent =
                    'Conteúdo copiado para a área de transferência.';
            }
        } catch (erro) {
            console.error(
                '[E-Fis+] Não foi possível copiar o conteúdo.',
                erro
            );

            if (status) {
                status.textContent =
                    'Não foi possível copiar o conteúdo.';
            }
        }
    }

    function informarEdicao() {
        const status = document.getElementById(
            'efis-editor-status'
        );

        if (status) {
            status.textContent =
                'Alterações ainda não salvas.';
        }
    }

    function abrir(classificador) {
        if (!classificador) {
            console.warn(
                '[E-Fis+] Nenhum classificador foi informado ao editor.'
            );

            return;
        }

        fechar();

        classificadorAberto = classificador;

        const editor = document.createElement('section');

        editor.id = ID_EDITOR;

        editor.style.position = 'fixed';
        editor.style.inset = '0';
        editor.style.zIndex = '2147483647';
        editor.style.backgroundColor = '#f5f5f5';
        editor.style.display = 'flex';
        editor.style.flexDirection = 'column';
        editor.style.padding = '18px';
        editor.style.boxSizing = 'border-box';

        editor.innerHTML = `
            <header
                style="
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                    margin-bottom: 14px;
                "
            >
                <div>
                    <strong
                        style="
                            display: block;
                            font-size: 20px;
                            margin-bottom: 4px;
                        "
                    >
                        E-Fis+ — Editor de Classificador
                    </strong>

                    <span>
                        Edite o conteúdo em uma área ampla.
                    </span>
                </div>

                <button
                    type="button"
                    id="efis-editor-fechar"
                    style="
                        min-width: 100px;
                        padding: 8px 14px;
                        cursor: pointer;
                    "
                >
                    Fechar
                </button>
            </header>

            <label
                for="efis-editor-nome"
                style="
                    display: block;
                    font-weight: bold;
                    margin-bottom: 5px;
                "
            >
                Nome do classificador
            </label>

            <input
                type="text"
                id="efis-editor-nome"
                style="
                    width: 100%;
                    box-sizing: border-box;
                    padding: 9px;
                    margin-bottom: 12px;
                    font-size: 15px;
                "
            >

            <label
                for="efis-editor-conteudo"
                style="
                    display: block;
                    font-weight: bold;
                    margin-bottom: 5px;
                "
            >
                Conteúdo do classificador
            </label>

            <textarea
                id="efis-editor-conteudo"
                spellcheck="false"
                style="
                    width: 100%;
                    flex: 1;
                    min-height: 0;
                    box-sizing: border-box;
                    resize: none;
                    padding: 14px;
                    border: 1px solid #888888;
                    border-radius: 4px;
                    font-family: Consolas, Monaco, monospace;
                    font-size: 15px;
                    line-height: 1.5;
                    background-color: #ffffff;
                "
            ></textarea>

            <footer
                style="
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    margin-top: 12px;
                "
            >
                <span id="efis-editor-status">
                    Conteúdo carregado da base sincronizada.
                </span>

                <div
                    style="
                        display: flex;
                        gap: 8px;
                    "
                >
                    <button
                        type="button"
                        id="efis-editor-copiar"
                        style="
                            padding: 8px 14px;
                            cursor: pointer;
                        "
                    >
                        Copiar conteúdo
                    </button>

                    <button
                        type="button"
                        id="efis-editor-salvar"
                        disabled
                        title="O salvamento no eproc será conectado em uma próxima etapa."
                        style="
                            padding: 8px 14px;
                        "
                    >
                        Salvar no eproc
                    </button>
                </div>
            </footer>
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

        if (campoNome) {
            campoNome.value =
                classificador.Nome || '';
        }

        if (campoConteudo) {
            campoConteudo.value =
                obterConteudo(classificador);

            campoConteudo.addEventListener(
                'input',
                informarEdicao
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

        console.log(
            '[E-Fis+] Editor aberto para:',
            classificador.Nome
        );
    }

    document.addEventListener(
        'keydown',
        function (evento) {
            if (
                evento.key === 'Escape' &&
                document.getElementById(ID_EDITOR)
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
        '[E-Fis+] Editor de classificadores carregado.'
    );
})();