/**
 * ============================================================
 * YNEVA+
 * Pesquisa Global de Classificadores
 * Arquivo: sincronizador.js
 * ============================================================
 */

(function () {
    'use strict';

    const QUANTIDADE_POR_PAGINA = 100;

    /**
     * Busca todos os classificadores disponíveis no eproc.
     *
     * @returns {Promise<object>}
     */
    async function sincronizar() {
        console.log(
            '[YNEVA+] Iniciando sincronização completa dos classificadores...'
        );

        const servico = window.EFisServicoClassificadores;

        if (
            !servico ||
            typeof servico.buscarPagina !== 'function'
        ) {
            throw new Error(
                '[YNEVA+] O serviço de classificadores não foi carregado.'
            );
        }

        const classificadores = [];

        /*
         * Primeiro buscamos a página inicial.
         * Ela também informa quantos classificadores existem no total.
         */
        const primeiraResposta = await servico.buscarPagina(
            0,
            QUANTIDADE_POR_PAGINA
        );

        const total = Number(
            primeiraResposta.recordsTotal || 0
        );

        const primeiraPagina = Array.isArray(
            primeiraResposta.data
        )
            ? primeiraResposta.data
            : [];

        classificadores.push(...primeiraPagina);

        console.log(
            `[YNEVA+] Progresso: ${classificadores.length} de ${total}`
        );

        /*
         * A próxima busca começa no registro 100.
         *
         * Depois:
         * 200, 300, 400...
         *
         * O laço termina quando alcançarmos o total informado
         * pelo servidor.
         */
        for (
            let inicio = QUANTIDADE_POR_PAGINA;
            inicio < total;
            inicio += QUANTIDADE_POR_PAGINA
        ) {
            const resposta = await servico.buscarPagina(
                inicio,
                QUANTIDADE_POR_PAGINA
            );

            const pagina = Array.isArray(resposta.data)
                ? resposta.data
                : [];

            classificadores.push(...pagina);

            console.log(
                `[YNEVA+] Progresso: ${classificadores.length} de ${total}`
            );
        }

        console.log(
            '[YNEVA+] Sincronização completa.'
        );

        console.log(
            '[YNEVA+] Total informado pelo servidor:',
            total
        );

        console.log(
            '[YNEVA+] Total realmente recebido:',
            classificadores.length
        );

        console.table(
            classificadores.slice(0, 10).map(
                classificador => ({
                    nome: classificador.Nome,
                    id:
                        classificador
                            .IdClassificadorConteudoAutomacao,
                    filtro:
                        classificador.FiltroPalavras
                })
            )
        );

        /*
         * Guarda temporariamente os dados na página.
         *
         * Isso é apenas para conferirmos o resultado.
         * Na próxima etapa, salvaremos no chrome.storage.
         */
        const armazenamento = window.EFisArmazenamento;

        if (
            !armazenamento ||
            typeof armazenamento.salvar !== 'function'
        ) {
            throw new Error(
                '[YNEVA+] O módulo de armazenamento não foi carregado.'
            );
        }

        await armazenamento.salvar(classificadores);

        window.efisClassificadoresSincronizados =
            classificadores;

        return {
            total,
            classificadores
        };
    }

    window.EFisPesquisaClassificadoresSincronizador = {
        sincronizar
    };

    console.log(
        '[YNEVA+] Sincronizador de classificadores carregado.'
    );
})();