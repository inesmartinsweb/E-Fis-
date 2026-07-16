/**
 * ============================================================
 * YNEVA+
 * Pesquisa Global de Classificadores
 * Arquivo: servico-classificadores.js
 * ============================================================
 *
 * Responsável por conhecer e utilizar a API de classificadores
 * do eproc.
 */

(function () {
    'use strict';

    const ACAO_LISTAGEM =
        'inteligencia_artificial/classificador_conteudo/listar_datatables';

    const ACAO_ORIGEM =
        'inteligencia_artificial/classificador_conteudo/listar';

    /**
     * Monta os dados enviados ao DataTables do eproc.
     *
     * @param {number} inicio Posição inicial dos registros.
     * @param {number} quantidade Quantidade solicitada.
     * @returns {URLSearchParams}
     */
    function montarDadosRequisicao(inicio, quantidade) {
        const dados = new URLSearchParams();

        dados.set('draw', '1');

        dados.set('columns[0][data]', 'Nome');
        dados.set('columns[0][name]', '');
        dados.set('columns[0][searchable]', 'true');
        dados.set('columns[0][orderable]', 'true');
        dados.set('columns[0][search][value]', '');
        dados.set('columns[0][search][regex]', 'false');

        dados.set('columns[1][data]', 'Filtro');
        dados.set('columns[1][name]', '');
        dados.set('columns[1][searchable]', 'true');
        dados.set('columns[1][orderable]', 'false');
        dados.set('columns[1][search][value]', '');
        dados.set('columns[1][search][regex]', 'false');

        dados.set('columns[2][data]', 'col_acoes');
        dados.set('columns[2][name]', '');
        dados.set('columns[2][searchable]', 'true');
        dados.set('columns[2][orderable]', 'false');
        dados.set('columns[2][search][value]', '');
        dados.set('columns[2][search][regex]', 'false');

        dados.set('order[0][column]', '0');
        dados.set('order[0][dir]', 'asc');

        dados.set('start', String(inicio));
        dados.set('length', String(quantidade));

        dados.set('search[value]', '');
        dados.set('search[regex]', 'false');

        dados.append(
            'dt_acoes[0][]',
            'inteligencia_artificial/classificador_conteudo/alterar'
        );
        dados.append('dt_acoes[0][]', 'false');

        dados.append(
            'dt_acoes[1][]',
            'inteligencia_artificial/classificador_conteudo/excluir'
        );
        dados.append('dt_acoes[1][]', 'false');

        dados.append(
            'dt_acoes[2][]',
            'inteligencia_artificial/classificador_conteudo/tipos_documento_modal'
        );
        dados.append('dt_acoes[2][]', 'false');

        dados.set(
            'dt_paramsComunsAcoes[0][name]',
            'IdClassificadorConteudoAutomacao'
        );
        dados.set(
            'dt_paramsComunsAcoes[0][type]',
            'DTO'
        );
        dados.set(
            'dt_paramsComunsAcoes[0][value]',
            'IdClassificadorConteudoAutomacao'
        );

        return dados;
    }

    /**
     * Monta a URL da API usando o hash da página atual.
     *
     * @returns {string}
     */
    function montarUrlListagem() {

    if (
        !window.EFisURL ||
        typeof window.EFisURL.localizarUrlListagemClassificadores !== 'function'
    ) {
        throw new Error(
            '[YNEVA+] O utilitário de URL não foi carregado.'
        );
    }

    const urlOriginal =
        window.EFisURL.localizarUrlListagemClassificadores();

    if (!urlOriginal) {
        throw new Error(
            '[YNEVA+] Não foi possível localizar a URL do DataTables.'
        );
    }

    console.log(
        '[YNEVA+] URL original localizada:',
        urlOriginal
    );

    return urlOriginal;
}

    /**
     * Busca uma página de classificadores.
     *
     * @param {number} inicio Posição inicial.
     * @param {number} quantidade Quantidade de registros.
     * @returns {Promise<object>}
     */
    async function buscarPagina(inicio = 0, quantidade = 100) {
        if (
            !window.EFisHTTP ||
            typeof window.EFisHTTP.postFormularioJSON !== 'function'
        ) {
            throw new Error(
                '[YNEVA+] O utilitário HTTP não foi carregado.'
            );
        }

        const url = montarUrlListagem();

        const dados = montarDadosRequisicao(
            inicio,
            quantidade
        );

        return window.EFisHTTP.postFormularioJSON(
            url,
            dados
        );
    }

    window.EFisServicoClassificadores = {
        buscarPagina
    };

    console.log(
        '[YNEVA+] Serviço de classificadores carregado.'
    );
})();