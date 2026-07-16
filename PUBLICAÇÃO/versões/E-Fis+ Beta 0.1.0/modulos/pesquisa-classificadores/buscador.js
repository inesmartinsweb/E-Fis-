/**
 * ============================================================
 * YNEVA+
 * Pesquisa Global de Classificadores
 * Arquivo: buscador.js
 * ============================================================
 */

(function () {
    'use strict';

    /**
     * Remove acentos e padroniza o texto para pesquisa.
     *
     * Exemplo:
     * "Prescrição" vira "prescricao".
     */
    function normalizarTexto(valor) {
        return String(valor || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    /**
     * Remove as tags HTML do campo Filtro.
     */
    function removerHTML(valor) {
        const elemento = document.createElement('div');

        elemento.innerHTML = String(valor || '');

        return elemento.textContent || '';
    }

    /**
     * Cria o texto completo utilizado na pesquisa.
     */
    function criarTextoPesquisavel(classificador) {
        const partes = [
            classificador.Nome,
            classificador.FiltroPalavras,
            removerHTML(classificador.Filtro),
            classificador.PromptLlmPromptVersao,
            classificador.IdClassificadorConteudoAutomacao
        ];

        return normalizarTexto(
            partes.filter(Boolean).join(' ')
        );
    }

    /**
     * Verifica se todas as palavras pesquisadas aparecem
     * no classificador, independentemente da ordem.
     *
     * Exemplo:
     * pesquisa: "art 40"
     *
     * encontra:
     * "Suspensão nos termos do art. 40 da LEF"
     */
    function correspondePesquisa(
        classificador,
        termoPesquisa
    ) {
        const termoNormalizado =
            normalizarTexto(termoPesquisa);

        if (!termoNormalizado) {
            return false;
        }

        const palavras = termoNormalizado
            .split(/\s+/)
            .filter(Boolean);

        const textoPesquisavel =
            criarTextoPesquisavel(classificador);

        return palavras.every(
            palavra => textoPesquisavel.includes(palavra)
        );
    }

    /**
     * Pesquisa na base completa.
     *
     * @param {Array<object>} classificadores
     * @param {string} termoPesquisa
     * @returns {Array<object>}
     */
    function pesquisar(
        classificadores,
        termoPesquisa
    ) {
        if (!Array.isArray(classificadores)) {
            return [];
        }

        return classificadores.filter(
            classificador =>
                correspondePesquisa(
                    classificador,
                    termoPesquisa
                )
        );
    }

    window.EFisPesquisaClassificadoresBuscador = {
        normalizarTexto,
        removerHTML,
        pesquisar
    };

    console.log(
        '[YNEVA+] Buscador de classificadores carregado.'
    );
})();