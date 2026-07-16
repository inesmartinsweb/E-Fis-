/**
 * ============================================================
 * E-Fis+
 * Utilitário de URL
 * Arquivo: modulos/utils/url.js
 * ============================================================
 */

(function () {
    'use strict';

    const ACAO_LISTAGEM_CLASSIFICADORES =
        'inteligencia_artificial/classificador_conteudo/listar_datatables';

    function obterParametro(nome) {
        const urlAtual = new URL(window.location.href);

        return urlAtual.searchParams.get(nome);
    }

    function obterAcaoAtual() {
        return obterParametro('acao');
    }

    function paginaDeClassificadores() {
        return obterAcaoAtual() ===
            'inteligencia_artificial/classificador_conteudo/listar';
    }

    /**
     * Procura exatamente a requisição AJAX utilizada pelo DataTables.
     */
    function localizarUrlListagemClassificadores() {
        const recursos = performance.getEntriesByType('resource');

        for (let indice = recursos.length - 1; indice >= 0; indice--) {
            const endereco = recursos[indice].name;

            try {
                const url = new URL(endereco, window.location.href);
                const acao = url.searchParams.get('acao');

                if (acao === ACAO_LISTAGEM_CLASSIFICADORES) {
                    console.log(
                        '[E-Fis+] Requisição correta do DataTables localizada:',
                        url.toString()
                    );

                    return url.toString();
                }
            } catch (erro) {
                // Ignora recursos que não possuem uma URL válida.
            }
        }

        console.warn(
            '[E-Fis+] Não foi localizada a requisição listar_datatables.'
        );

        return null;
    }

    window.EFisURL = {
        obterParametro,
        obterAcaoAtual,
        paginaDeClassificadores,
        localizarUrlListagemClassificadores
    };

    console.log('[E-Fis+] Utilitário de URL carregado.');
})();