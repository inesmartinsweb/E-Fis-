/**
 * ============================================================
 * YNEVA+
 * Módulo: Pesquisa Global de Classificadores
 * Arquivo: index.js
 * ============================================================
 */

(function () {
    'use strict';

    function iniciarPesquisaClassificadores() {
        const interfacePesquisa =
            window.EFisPesquisaClassificadoresInterface;

        if (
            !interfacePesquisa ||
            typeof interfacePesquisa.criarPainel !== 'function'
        ) {
            console.warn(
                '[YNEVA+] O arquivo interface.js não foi carregado.'
            );
            return;
        }

        interfacePesquisa.criarPainel();

        console.log(
            '[YNEVA+] Pesquisa Global de Classificadores iniciada.'
        );
    }

    iniciarPesquisaClassificadores();
})();