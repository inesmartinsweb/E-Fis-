/**
 * ============================================================
 * YNEVA+
 * Armazenamento
 * ============================================================
 */

(function () {
    'use strict';

    const CHAVE = 'efis_classificadores';

    async function salvar(classificadores) {

        await chrome.storage.local.set({
            [CHAVE]: classificadores,
            dataSincronizacao: Date.now()
        });

        console.log(
            `[YNEVA+] ${classificadores.length} classificadores salvos.`
        );
    }

    async function carregar() {

        const dados =
            await chrome.storage.local.get([
                CHAVE,
                'dataSincronizacao'
            ]);

        return {
            classificadores:
                dados[CHAVE] || [],

            data:
                dados.dataSincronizacao || null
        };
    }

    async function limpar() {

        await chrome.storage.local.remove([
            CHAVE,
            'dataSincronizacao'
        ]);

        console.log(
            '[YNEVA+] Base removida.'
        );
    }

    window.EFisArmazenamento = {

        salvar,

        carregar,

        limpar

    };

    console.log(
        '[YNEVA+] Armazenamento carregado.'
    );

})();