console.log("Olá, YNEVA+!");

(function () {
    'use strict';

    const MODULOS_EFIS = {
        dataReativacao: {
            arquivo: 'modulos/data-reativacao.js'
        }
    };

    async function iniciarEFis() {
        try {
            const configuracoes =
                await chrome.storage.sync.get({
                    dataReativacao: true
                });

            if (configuracoes.dataReativacao) {
                executarModuloDataReativacao();
            }
        } catch (erro) {
            console.error(
                '[YNEVA+] Erro ao iniciar a extensão:',
                erro
            );
        }
    }

    function executarModuloDataReativacao() {
        if (
            typeof window.EFisDataReativacao !==
            'function'
        ) {
            console.warn(
                '[YNEVA+] O módulo de data de reativação não foi carregado.'
            );

            return;
        }

        window.EFisDataReativacao();
    }

    iniciarEFis();
})();