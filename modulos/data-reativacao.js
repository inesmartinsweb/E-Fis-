window.EFisDataReativacao = function () {
    'use strict';

    const ID_DATA = 'efis-data-reativacao';

    function obterData() {
        const elementos =
            document.querySelectorAll('[aria-description]');

        for (const elemento of elementos) {
            const descricao =
                elemento.getAttribute('aria-description') || '';

            const resultado = descricao.match(
                /Data prevista para reativação:\s*(\d{2}\/\d{2}\/\d{4})/i
            );

            if (resultado) {
                return resultado[1];
            }
        }

        return null;
    }

    function localizarSituacao() {
        return document.querySelector('#txtSituacao');
    }

    function criarEtiqueta(data) {
        const etiqueta = document.createElement('span');

        etiqueta.id = ID_DATA;

        etiqueta.innerHTML =
            '<strong>Reativação:</strong> ' + data;

        etiqueta.title =
            'Data prevista para reativação: ' + data;

        /*
         * A etiqueta fica fora da caixa escura
         * da situação.
         */
        etiqueta.style.setProperty(
            'display',
            'inline-block',
            'important'
        );

        etiqueta.style.setProperty(
            'background',
            'transparent',
            'important'
        );

        etiqueta.style.setProperty(
            'background-color',
            'transparent',
            'important'
        );

        etiqueta.style.setProperty(
            'color',
            '#222',
            'important'
        );

        etiqueta.style.setProperty(
            'font-size',
            '15px',
            'important'
        );

        etiqueta.style.setProperty(
            'font-weight',
            'normal',
            'important'
        );

        etiqueta.style.setProperty(
            'line-height',
            'normal',
            'important'
        );

        etiqueta.style.setProperty(
            'vertical-align',
            'middle',
            'important'
        );

        etiqueta.style.setProperty(
            'margin-left',
            '8px',
            'important'
        );

        etiqueta.style.setProperty(
            'padding',
            '0',
            'important'
        );

        etiqueta.style.setProperty(
            'border',
            'none',
            'important'
        );

        etiqueta.style.setProperty(
            'box-shadow',
            'none',
            'important'
        );

        etiqueta.style.setProperty(
            'text-shadow',
            'none',
            'important'
        );

        etiqueta.style.setProperty(
            'white-space',
            'nowrap',
            'important'
        );

        /*
         * Somente a palavra "Reativação:"
         * ficará em negrito.
         */
        const titulo = etiqueta.querySelector('strong');

        if (titulo) {
            titulo.style.setProperty(
                'font-weight',
                '700',
                'important'
            );

            titulo.style.setProperty(
                'color',
                '#222',
                'important'
            );
        }

        return etiqueta;
    }

    function inserirOuAtualizarData() {
        const data = obterData();
        const situacao = localizarSituacao();

        if (!data || !situacao) {
            return false;
        }

        let etiqueta =
            document.getElementById(ID_DATA);

        if (!etiqueta) {
            etiqueta = criarEtiqueta(data);

            /*
             * Insere depois da situação, e não dentro dela.
             * Assim, não recebe o fundo escuro.
             */
            situacao.insertAdjacentElement(
                'afterend',
                etiqueta
            );
        } else {
            etiqueta.innerHTML =
                '<strong>Reativação:</strong> ' + data;

            etiqueta.title =
                'Data prevista para reativação: ' +
                data;

            const titulo =
                etiqueta.querySelector('strong');

            if (titulo) {
                titulo.style.setProperty(
                    'font-weight',
                    '700',
                    'important'
                );

                titulo.style.setProperty(
                    'color',
                    '#222',
                    'important'
                );
            }

            /*
             * Caso outra extensão mova a situação,
             * recolocamos a etiqueta ao lado dela.
             */
            if (
                etiqueta.previousElementSibling !==
                situacao
            ) {
                situacao.insertAdjacentElement(
                    'afterend',
                    etiqueta
                );
            }
        }

        return true;
    }

    function iniciarTentativas() {
        let tentativas = 0;

        const intervalo = setInterval(function () {
            tentativas++;

            inserirOuAtualizarData();

            if (tentativas >= 60) {
                clearInterval(intervalo);
            }
        }, 500);
    }

    function iniciarObservador() {
        let atualizacaoAgendada = false;

        const observador =
            new MutationObserver(function () {
                if (atualizacaoAgendada) {
                    return;
                }

                atualizacaoAgendada = true;

                setTimeout(function () {
                    inserirOuAtualizarData();
                    atualizacaoAgendada = false;
                }, 100);
            });

        observador.observe(
            document.documentElement,
            {
                childList: true,
                subtree: true
            }
        );
    }

    iniciarTentativas();
    iniciarObservador();
};