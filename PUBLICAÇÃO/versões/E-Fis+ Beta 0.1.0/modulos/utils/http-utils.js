/**
 * ============================================================
 * YNEVA+
 * Utilitário de requisições HTTP
 * Arquivo: modulos/utils/http-utils.js
 * ============================================================
 */

(function () {
    'use strict';

    async function postFormularioJSON(url, dados) {
        if (!url) {
            throw new Error(
                '[YNEVA+] A URL da requisição não foi informada.'
            );
        }

        console.log('[HTTP] URL:', url);
        console.log('[HTTP] Dados:', dados.toString());

        const resposta = await fetch(url, {
            method: 'POST',

            headers: {
                Accept:
                    'application/json, text/javascript, */*; q=0.01',

                'Content-Type':
                    'application/x-www-form-urlencoded; charset=UTF-8',

                'X-Requested-With': 'XMLHttpRequest'
            },

            body: dados.toString(),

            credentials: 'include'
        });

        console.log('[HTTP] Status:', resposta.status);

        if (!resposta.ok) {
            throw new Error(
                `[YNEVA+] Erro HTTP ${resposta.status}.`
            );
        }

        const textoResposta = await resposta.text();

        console.log(
            '[HTTP] Início da resposta:',
            textoResposta.slice(0, 500)
        );

        try {
            const resultado = JSON.parse(textoResposta);

            console.log('[HTTP] JSON convertido com sucesso.');

            return resultado;
        } catch (erro) {
            console.error(
                '[HTTP] A resposta não pôde ser convertida em JSON.',
                erro
            );

            throw new Error(
                '[YNEVA+] O eproc retornou uma resposta que não é um JSON válido.'
            );
        }
    }

    window.EFisHTTP = {
        postFormularioJSON
    };

    console.log(
        '[YNEVA+] Utilitário HTTP carregado.'
    );
})();