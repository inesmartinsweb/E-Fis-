/**
 * ============================================================
 * YNEVA
 * Pesquisa Global de Classificadores
 * Arquivo: interface.js
 * ============================================================
 */

(function () {
    'use strict';

    const ID_PAINEL = 'efis-pesquisa-classificadores';
    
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

    function normalizarTexto(valor) {
        return String(valor || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
    }

    function criarTextoCompletoPesquisa(classificador) {
        return normalizarTexto(
            [
                classificador.Nome,
                classificador.FiltroPalavras,
                removerHTML(classificador.Filtro),
                classificador.PromptLlmPromptVersao
            ]
                .filter(Boolean)
                .join(' ')
        );
    }

    function obterModoPesquisa() {
        const opcaoSelecionada = document.querySelector(
            'input[name="yneva-modo-pesquisa"]:checked'
        );

        return opcaoSelecionada
            ? opcaoSelecionada.value
            : 'frase';
    }

    function pesquisarClassificadores(termo, modoPesquisa) {
        const termoNormalizado = normalizarTexto(termo);

        if (!termoNormalizado) {
            return [];
        }

        if (modoPesquisa === 'palavras') {
            const palavras = termoNormalizado
                .split(' ')
                .filter(Boolean);

            return baseClassificadores.filter(
                function (classificador) {
                    const textoCompleto =
                        criarTextoCompletoPesquisa(
                            classificador
                        );

                    return palavras.every(
                        function (palavra) {
                            return textoCompleto.includes(
                                palavra
                            );
                        }
                    );
                }
            );
        }

        return baseClassificadores.filter(
            function (classificador) {
                const textoCompleto =
                    criarTextoCompletoPesquisa(
                        classificador
                    );

                return textoCompleto.includes(
                    termoNormalizado
                );
            }
        );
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

    function limparNomeClassificador(nome) {
    return String(nome || '')
        .replace(/\s*-\s*GLOBAL\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
}

function escaparExpressaoRegular(valor) {
    return String(valor).replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );
}

function criarTrechoDestacado(
    texto,
    termoPesquisa,
    modoPesquisa
) {
    const fragmento = document.createDocumentFragment();

    const textoOriginal = String(texto || '');

    if (!termoPesquisa) {
        fragmento.appendChild(
            document.createTextNode(textoOriginal)
        );

        return fragmento;
    }

    let partesPesquisa = [];

    if (modoPesquisa === 'palavras') {
        partesPesquisa = termoPesquisa
            .trim()
            .split(/\s+/)
            .filter(Boolean);
    } else {
        partesPesquisa = [
            termoPesquisa.trim()
        ];
    }

    if (partesPesquisa.length === 0) {
        fragmento.appendChild(
            document.createTextNode(textoOriginal)
        );

        return fragmento;
    }

    const expressao = new RegExp(
        `(${partesPesquisa
            .map(escaparExpressaoRegular)
            .join('|')})`,
        'gi'
    );

    const partesTexto = textoOriginal.split(expressao);

    partesTexto.forEach(function (parte) {
        const corresponde = partesPesquisa.some(
            function (item) {
                return (
                    parte.toLocaleLowerCase('pt-BR') ===
                    item.toLocaleLowerCase('pt-BR')
                );
            }
        );

        if (corresponde) {
            const destaque =
                document.createElement('mark');

            destaque.className =
                'yneva-termo-destacado';

            destaque.textContent = parte;

            fragmento.appendChild(destaque);
        } else {
            fragmento.appendChild(
                document.createTextNode(parte)
            );
        }
    });

    return fragmento;
}

    function criarCartaoResultado(
    classificador,
    termoPesquisa,
    modoPesquisa
) {
    const cartao = document.createElement('article');

    cartao.className =
        'efis-resultado-classificador';

    const cabecalho = document.createElement('div');

    cabecalho.className =
        'yneva-resultado-cabecalho';

    const blocoTitulo = document.createElement('div');

    blocoTitulo.className =
        'yneva-resultado-titulo-bloco';

    const icone = document.createElement('span');

    icone.className =
        'yneva-resultado-icone';

    icone.textContent = '📄';

    const nomeOriginal =
        classificador.Nome ||
        'Classificador sem nome';

    const nome = document.createElement('strong');

    nome.className =
        'yneva-resultado-titulo';

    nome.textContent =
        limparNomeClassificador(nomeOriginal);

    blocoTitulo.appendChild(icone);
    blocoTitulo.appendChild(nome);

    cabecalho.appendChild(blocoTitulo);

    if (
        String(nomeOriginal)
            .toUpperCase()
            .includes('GLOBAL')
    ) {
        const selo = document.createElement('span');

        selo.className =
            'yneva-resultado-selo';

        selo.textContent = 'GLOBAL';

        cabecalho.appendChild(selo);
    }

    const rotuloTrecho =
        document.createElement('span');

    rotuloTrecho.className =
        'yneva-resultado-rotulo';

    rotuloTrecho.textContent =
        'Trecho encontrado';

    const trecho = document.createElement('div');

    trecho.className =
        'yneva-resultado-trecho';

    trecho.appendChild(
        criarTrechoDestacado(
            criarTrecho(classificador),
            termoPesquisa,
            modoPesquisa
        )
    );

    const rodape = document.createElement('div');

    rodape.className =
        'yneva-resultado-rodape';

    const linkEdicao =
        obterLinkEdicao(classificador);

    if (linkEdicao) {
        const botaoAbrir =
            document.createElement('button');

        botaoAbrir.type = 'button';

        botaoAbrir.className =
            'yneva-botao-abrir-classificador';

        botaoAbrir.textContent =
            'Abrir →';

        botaoAbrir.addEventListener(
            'click',
            function () {
                const editor =
                    window
                        .EFisEditorClassificadores;

                if (
                    !editor ||
                    typeof editor.abrir !==
                        'function'
                ) {
                    console.warn(
                        '[YNEVA] O editor de classificadores não foi carregado.'
                    );

                    return;
                }

                editor.abrir(classificador);
            }
        );

        rodape.appendChild(botaoAbrir);
    }

    cartao.appendChild(cabecalho);
    cartao.appendChild(rotuloTrecho);
    cartao.appendChild(trecho);
    cartao.appendChild(rodape);

    return cartao;
}

    function exibirResultados(
    resultados,
    termoPesquisa,
    modoPesquisa
) {
    const areaResultados = document.getElementById(
        'efis-resultados-classificadores'
    );

    if (!areaResultados) {
        return;
    }

    areaResultados.innerHTML = '';
    areaResultados.hidden = false;

    if (resultados.length === 0) {
        const mensagem =
            document.createElement('div');

        mensagem.className =
            'yneva-sem-resultados';

        mensagem.textContent =
            'Nenhum classificador foi encontrado.';

        areaResultados.appendChild(mensagem);

        return;
    }

    const resumo =
        document.createElement('div');

    resumo.className =
        'yneva-resumo-resultados';

    resumo.innerHTML = `
        <strong>${resultados.length}</strong>
        ${
            resultados.length === 1
                ? 'resultado encontrado'
                : 'resultados encontrados'
        }
    `;

    areaResultados.appendChild(resumo);

    const lista =
        document.createElement('div');

    lista.className =
        'yneva-lista-resultados';

    resultados.forEach(
        function (classificador) {
            lista.appendChild(
                criarCartaoResultado(
                    classificador,
                    termoPesquisa,
                    modoPesquisa
                )
            );
        }
    );

    areaResultados.appendChild(lista);
}

    function executarPesquisa() {
        const campoPesquisa =
            document.getElementById(
                'efis-campo-pesquisa-classificadores'
            );

        if (!campoPesquisa) {
            return;
        }

        const termo =
            campoPesquisa.value.trim();

        if (!termo) {
            limparResultados();
            return;
        }

        const modoPesquisa =
            obterModoPesquisa();

        const resultados =
    pesquisarClassificadores(
        termo,
        modoPesquisa
    );

exibirResultados(
    resultados,
    termo,
    modoPesquisa
);
    }

    async function atualizarSituacaoBase() {
        const status =
            document.getElementById(
                'efis-status-classificadores'
            );

        const botao =
            document.getElementById(
                'efis-sincronizar-classificadores'
            );

        const armazenamento =
            window.EFisArmazenamento;

        if (!status) {
            return;
        }

        if (
            !armazenamento ||
            typeof armazenamento.carregar !==
                'function'
        ) {
            status.textContent =
                'O módulo de armazenamento não foi carregado.';

            return;
        }

        try {
            const dados =
                await armazenamento.carregar();

            baseClassificadores =
                Array.isArray(
                    dados.classificadores
                )
                    ? dados.classificadores
                    : [];

            if (
                baseClassificadores.length === 0
            ) {
                status.innerHTML = `
                    <strong>
                        Nenhum classificador sincronizado.
                    </strong>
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
                <strong>
                    ✅ Base sincronizada
                </strong>
                <br>
                ${baseClassificadores.length}
                classificadores salvos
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
                '[YNEVA] Erro ao consultar a base local.',
                erro
            );

            status.textContent =
                'Não foi possível consultar a base salva.';
        }
    }

    async function executarSincronizacao() {
        const status =
            document.getElementById(
                'efis-status-classificadores'
            );

        const botao =
            document.getElementById(
                'efis-sincronizar-classificadores'
            );

        const sincronizador =
            window
                .EFisPesquisaClassificadoresSincronizador;

        if (
            !sincronizador ||
            typeof sincronizador.sincronizar !==
                'function'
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
                botao.textContent =
                    'Sincronizando...';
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
                '[YNEVA] Erro durante a sincronização.',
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

    function ocultarAvisoInformativo() {
        const avisosInformativos =
            document.querySelectorAll(
                '.alert-info, .alert.alert-info'
            );

        avisosInformativos.forEach(
            function (aviso) {
                const textoAviso =
                    aviso.textContent || '';

                if (
                    textoAviso.includes(
                        'Utilize o classificador por conteúdo'
                    )
                ) {
                    aviso.style.display =
                        'none';
                }
            }
        );
    }

    function criarPainel() {
        if (!paginaDeClassificadores()) {
            return;
        }

        if (
            document.getElementById(
                ID_PAINEL
            )
        ) {
            return;
        }

        const pontoDeInsercao =
            localizarPontoDeInsercao();

        if (!pontoDeInsercao) {
            console.warn(
                '[YNEVA] A tabela de classificadores não foi localizada.'
            );

            return;
        }

        ocultarAvisoInformativo();

        const painel =
            document.createElement(
                'section'
            );

        painel.id =
            ID_PAINEL;

        painel.innerHTML = `
            <header class="yneva-barra-pesquisa">
                <div class="yneva-marca-compacta">

    <div class="yneva-logo-mini">
        Y
    </div>

    <span>
        Pesquisar classificadores
    </span>

</div>

                <div class="yneva-bloco-pesquisa">
                    <div class="yneva-campo-pesquisa">
                        <span
                            class="yneva-icone-pesquisa"
                            aria-hidden="true"
                        >
                            🔎
                        </span>

                        <input
                            type="search"
                            id="efis-campo-pesquisa-classificadores"
                            placeholder="Digite um nome, palavra ou trecho..."
                            autocomplete="off"
                            aria-label="Pesquisar classificadores"
                        >
                    </div>

                    <div class="yneva-modo-pesquisa">
                        <span class="yneva-label-modo">
                            Pesquisar por:
                        </span>

                        <label class="yneva-radio">
                            <input
                                type="radio"
                                name="yneva-modo-pesquisa"
                                value="frase"
                                checked
                            >

                            <span>
                                Frase exata
                            </span>
                        </label>

                        <label class="yneva-radio">
                            <input
                                type="radio"
                                name="yneva-modo-pesquisa"
                                value="palavras"
                            >

                            <span>
                                Todas as palavras
                            </span>
                        </label>
                    </div>
                </div>

                <button
                    type="button"
                    id="efis-sincronizar-classificadores"
                    class="yneva-botao-sincronizar"
                >
                    Atualizar base
                </button>
            </header>

            <section class="yneva-indicadores">
                <div
                    id="efis-status-classificadores"
                    class="yneva-status-classificadores"
                >
                    Consultando a base salva...
                </div>
            </section>

            <section
                id="efis-resultados-classificadores"
                class="yneva-resultados-classificadores"
                hidden
            ></section>
        `;

        pontoDeInsercao
            .parentElement
            .insertBefore(
                painel,
                pontoDeInsercao
            );

        const botaoSincronizar =
            document.getElementById(
                'efis-sincronizar-classificadores'
            );

        const campoPesquisa =
            document.getElementById(
                'efis-campo-pesquisa-classificadores'
            );

        const opcoesModoPesquisa =
            document.querySelectorAll(
                'input[name="yneva-modo-pesquisa"]'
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

        opcoesModoPesquisa.forEach(
            function (opcao) {
                opcao.addEventListener(
                    'change',
                    executarPesquisa
                );
            }
        );

        atualizarSituacaoBase();

        console.log(
            '[YNEVA] Interface da Pesquisa Global criada.'
        );
    }

    window.EFisPesquisaClassificadoresInterface = {
        criarPainel,
        atualizarSituacaoBase
    };

    console.log(
        '[YNEVA] Arquivo interface.js carregado.'
    );
})();