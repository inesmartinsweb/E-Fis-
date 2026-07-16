/**
 * ============================================================
 * E-Fis+
 * Pesquisa Global de Classificadores
 * Arquivo: interface.js
 * ============================================================
 */

(function () {
    'use strict';

    const ID_PAINEL = 'efis-pesquisa-classificadores';
    const LIMITE_RESULTADOS_EXIBIDOS = 100;

    let baseClassificadores = [];

    function paginaDeClassificadores() {
        return window.location.href.includes(
            'inteligencia_artificial/classificador_conteudo/listar'
        );
    }

    function localizarPontoDeInsercao() {
        return (
            document.querySelector('.dataTables_wrapper') ||
            document.querySelector('table')
        );
    }

    function formatarData(dataEmMilissegundos) {
        if (!dataEmMilissegundos) {
            return 'Data não disponível';
        }

        const data = new Date(dataEmMilissegundos);

        return data.toLocaleString('pt-BR');
    }

    function removerHTML(valor) {
        const elemento = document.createElement('div');

        elemento.innerHTML = String(valor || '');

        return elemento.textContent || '';
    }

    function criarTrecho(classificador) {
        const conteudo =
            classificador.FiltroPalavras ||
            removerHTML(classificador.Filtro) ||
            classificador.PromptLlmPromptVersao ||
            'Nenhum conteúdo disponível.';

        const textoLimpo = String(conteudo)
            .replace(/\s+/g, ' ')
            .trim();

        if (textoLimpo.length <= 280) {
            return textoLimpo;
        }

        return `${textoLimpo.slice(0, 280)}...`;
    }

    function obterLinkEdicao(classificador) {
        if (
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
            return null;
        }
    }

    function limparResultados() {
        const areaResultados = document.getElementById(
            'efis-resultados-classificadores'
        );

        if (!areaResultados) {
            return;
        }

        areaResultados.innerHTML = '';
        areaResultados.hidden = true;
    }

    function criarCartaoResultado(classificador) {
        const cartao = document.createElement('article');

        cartao.className = 'efis-resultado-classificador';

        cartao.style.border = '1px solid #cccccc';
        cartao.style.borderRadius = '6px';
        cartao.style.padding = '10px';
        cartao.style.marginTop = '8px';
        cartao.style.backgroundColor = '#ffffff';

        const nome = document.createElement('strong');

        nome.textContent =
            classificador.Nome || 'Classificador sem nome';

        nome.style.display = 'block';
        nome.style.marginBottom = '6px';

        const trecho = document.createElement('div');

        trecho.textContent = criarTrecho(classificador);
        trecho.style.whiteSpace = 'pre-wrap';
        trecho.style.marginBottom = '8px';

        const linkEdicao = obterLinkEdicao(classificador);

        cartao.appendChild(nome);
        cartao.appendChild(trecho);

        if (linkEdicao) {
            const botaoAbrir = document.createElement('button');

            botaoAbrir.type = 'button';
            botaoAbrir.textContent = 'Abrir classificador';

            botaoAbrir.style.padding = '6px 10px';
            botaoAbrir.style.cursor = 'pointer';

            botaoAbrir.addEventListener(
                'click',
                function () {
                    const editor =
                        window.EFisEditorClassificadores;

                    if (
                        !editor ||
                        typeof editor.abrir !== 'function'
                    ) {
                        console.warn(
                            '[E-Fis+] O editor de classificadores não foi carregado.'
                        );

                        return;
                    }

                    editor.abrir(classificador);
                }
            );

            cartao.appendChild(botaoAbrir);
        }

        return cartao;
    }

    function exibirResultados(resultados) {
        const areaResultados = document.getElementById(
            'efis-resultados-classificadores'
        );

        if (!areaResultados) {
            return;
        }

        areaResultados.innerHTML = '';
        areaResultados.hidden = false;

        if (resultados.length === 0) {
            const mensagem = document.createElement('div');

            mensagem.textContent =
                'Nenhum classificador foi encontrado.';

            areaResultados.appendChild(mensagem);

            return;
        }

        const resumo = document.createElement('div');

        const quantidadeExibida = Math.min(
            resultados.length,
            LIMITE_RESULTADOS_EXIBIDOS
        );

        resumo.textContent =
            `${resultados.length} resultado(s) encontrado(s). ` +
            `Exibindo ${quantidadeExibida}.`;

        resumo.style.marginTop = '10px';
        resumo.style.fontWeight = 'bold';

        areaResultados.appendChild(resumo);

        resultados
            .slice(0, LIMITE_RESULTADOS_EXIBIDOS)
            .forEach(classificador => {
                areaResultados.appendChild(
                    criarCartaoResultado(classificador)
                );
            });

        if (resultados.length > LIMITE_RESULTADOS_EXIBIDOS) {
            const aviso = document.createElement('div');

            aviso.textContent =
                'Digite mais palavras para refinar a pesquisa.';

            aviso.style.marginTop = '10px';

            areaResultados.appendChild(aviso);
        }
    }

    function executarPesquisa() {
        const campoPesquisa = document.getElementById(
            'efis-campo-pesquisa-classificadores'
        );

        const buscador =
            window.EFisPesquisaClassificadoresBuscador;

        if (!campoPesquisa) {
            return;
        }

        const termo = campoPesquisa.value.trim();

        if (!termo) {
            limparResultados();
            return;
        }

        if (
            !buscador ||
            typeof buscador.pesquisar !== 'function'
        ) {
            console.warn(
                '[E-Fis+] O buscador não foi carregado.'
            );

            return;
        }

        const resultados = buscador.pesquisar(
            baseClassificadores,
            termo
        );

        exibirResultados(resultados);
    }

    async function atualizarSituacaoBase() {
        const status = document.getElementById(
            'efis-status-classificadores'
        );

        const botao = document.getElementById(
            'efis-sincronizar-classificadores'
        );

        const armazenamento = window.EFisArmazenamento;

        if (!status) {
            return;
        }

        if (
            !armazenamento ||
            typeof armazenamento.carregar !== 'function'
        ) {
            status.textContent =
                'O módulo de armazenamento não foi carregado.';

            return;
        }

        try {
            const dados = await armazenamento.carregar();

            baseClassificadores = Array.isArray(
                dados.classificadores
            )
                ? dados.classificadores
                : [];

            if (baseClassificadores.length === 0) {
                status.innerHTML = `
                    <strong>Nenhum classificador sincronizado.</strong>
                    <br>
                    Clique no botão para criar a base local.
                `;

                if (botao) {
                    botao.textContent =
                        'Sincronizar classificadores';
                }

                limparResultados();

                return;
            }

            status.innerHTML = `
                <strong>✅ Base sincronizada</strong>
                <br>
                ${baseClassificadores.length} classificadores salvos
                <br>
                Última atualização:
                ${formatarData(dados.data)}
            `;

            if (botao) {
                botao.textContent =
                    'Atualizar classificadores';
            }
        } catch (erro) {
            console.error(
                '[E-Fis+] Erro ao consultar a base local.',
                erro
            );

            status.textContent =
                'Não foi possível consultar a base salva.';
        }
    }

    async function executarSincronizacao() {
        const status = document.getElementById(
            'efis-status-classificadores'
        );

        const botao = document.getElementById(
            'efis-sincronizar-classificadores'
        );

        const sincronizador =
            window.EFisPesquisaClassificadoresSincronizador;

        if (
            !sincronizador ||
            typeof sincronizador.sincronizar !== 'function'
        ) {
            if (status) {
                status.textContent =
                    'O sincronizador não foi carregado.';
            }

            return;
        }

        try {
            if (botao) {
                botao.disabled = true;
                botao.textContent = 'Sincronizando...';
            }

            if (status) {
                status.textContent =
                    'Buscando todos os classificadores no eproc...';
            }

            await sincronizador.sincronizar();

            await atualizarSituacaoBase();

            executarPesquisa();
        } catch (erro) {
            console.error(
                '[E-Fis+] Erro durante a sincronização.',
                erro
            );

            if (status) {
                status.textContent =
                    'A sincronização não foi concluída.';
            }
        } finally {
            if (botao) {
                botao.disabled = false;
            }
        }
    }

    function criarPainel() {
        if (!paginaDeClassificadores()) {
            return;
        }

        if (document.getElementById(ID_PAINEL)) {
            return;
        }

        const pontoDeInsercao = localizarPontoDeInsercao();

        if (!pontoDeInsercao) {
            console.warn(
                '[E-Fis+] A tabela de classificadores não foi localizada.'
            );

            return;
        }

        const painel = document.createElement('section');

        painel.id = ID_PAINEL;

        painel.innerHTML = `
            <div>
                <strong>
                    E-Fis+ — Pesquisa Global de Classificadores
                </strong>
            </div>

            <div>
                <button
                    type="button"
                    id="efis-sincronizar-classificadores"
                >
                    Sincronizar classificadores
                </button>
            </div>

            <div>
                <input
                    type="search"
                    id="efis-campo-pesquisa-classificadores"
                    placeholder="Pesquisar por nome ou conteúdo..."
                    autocomplete="off"
                >
            </div>

            <div id="efis-status-classificadores">
                Consultando a base salva...
            </div>

            <div
                id="efis-resultados-classificadores"
                hidden
            ></div>
        `;

        pontoDeInsercao.parentElement.insertBefore(
            painel,
            pontoDeInsercao
        );

        const botaoSincronizar = document.getElementById(
            'efis-sincronizar-classificadores'
        );

        const campoPesquisa = document.getElementById(
            'efis-campo-pesquisa-classificadores'
        );

        if (botaoSincronizar) {
            botaoSincronizar.addEventListener(
                'click',
                executarSincronizacao
            );
        }

        if (campoPesquisa) {
            campoPesquisa.addEventListener(
                'input',
                executarPesquisa
            );
        }

        atualizarSituacaoBase();

        console.log(
            '[E-Fis+] Interface da Pesquisa Global criada.'
        );
    }

    window.EFisPesquisaClassificadoresInterface = {
        criarPainel,
        atualizarSituacaoBase
    };

    console.log(
        '[E-Fis+] Arquivo interface.js carregado.'
    );
})();