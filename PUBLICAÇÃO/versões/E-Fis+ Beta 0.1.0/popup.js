document.addEventListener(
    'DOMContentLoaded',
    iniciarPainel
);

async function iniciarPainel() {
    await carregarConfiguracoes();
    await carregarSituacaoBase();
    configurarBotoes();
}

async function carregarConfiguracoes() {
    const campoDataReativacao =
        document.getElementById('dataReativacao');

    if (!campoDataReativacao) {
        return;
    }

    const configuracoes =
        await chrome.storage.sync.get({
            dataReativacao: true
        });

    campoDataReativacao.checked =
        configuracoes.dataReativacao;

    campoDataReativacao.addEventListener(
        'change',
        async function () {
            await chrome.storage.sync.set({
                dataReativacao:
                    campoDataReativacao.checked
            });

            atualizarStatusGeral();

            mostrarMensagem(
                campoDataReativacao.checked
                    ? 'A Data prevista para reativação foi ativada.'
                    : 'A Data prevista para reativação foi desativada.'
            );
        }
    );

    atualizarStatusGeral();
}

async function carregarSituacaoBase() {
    const quantidade =
        document.getElementById(
            'quantidadeClassificadores'
        );

    const dataSincronizacao =
        document.getElementById(
            'dataSincronizacao'
        );

    const iconeStatus =
        document.getElementById(
            'iconeStatusBase'
        );

    try {
        const dados = await chrome.storage.local.get([
            'efis_classificadores',
            'dataSincronizacao'
        ]);

        const classificadores = Array.isArray(
            dados.efis_classificadores
        )
            ? dados.efis_classificadores
            : [];

        if (classificadores.length === 0) {
            if (quantidade) {
                quantidade.textContent =
                    'Nenhuma base sincronizada';
            }

            if (dataSincronizacao) {
                dataSincronizacao.textContent =
                    'Abra a página dos classificadores no eproc para sincronizar a base.';
            }

            if (iconeStatus) {
                iconeStatus.textContent = '!';
                iconeStatus.classList.remove('ativo');
            }

            return;
        }

        if (quantidade) {
            quantidade.textContent =
                `${classificadores.length} classificadores`;
        }

        if (dataSincronizacao) {
            dataSincronizacao.textContent =
                `Última sincronização: ${formatarData(
                    dados.dataSincronizacao
                )}`;
        }

        if (iconeStatus) {
            iconeStatus.textContent = '✓';
            iconeStatus.classList.add('ativo');
        }
    } catch (erro) {
        console.error(
            '[YNEVA+] Erro ao consultar a base local.',
            erro
        );

        if (quantidade) {
            quantidade.textContent =
                'Não foi possível consultar a base';
        }

        if (dataSincronizacao) {
            dataSincronizacao.textContent =
                'Tente fechar e abrir novamente o popup.';
        }
    }
}

function atualizarStatusGeral() {
    const campoDataReativacao =
        document.getElementById('dataReativacao');

    const statusGeral =
        document.getElementById('statusGeral');

    if (!statusGeral || !campoDataReativacao) {
        return;
    }

    statusGeral.textContent =
        campoDataReativacao.checked
            ? 'Módulos ativos'
            : '1 módulo desativado';
}

function configurarBotoes() {
    const botaoNovidades =
        document.getElementById('botaoNovidades');

    const botaoSobre =
        document.getElementById('botaoSobre');

    if (botaoNovidades) {
        botaoNovidades.addEventListener(
            'click',
            function () {
                mostrarMensagem(
                    'Versão 0.1.0: Pesquisa Global de Classificadores, editor em tela cheia e Data prevista para reativação.'
                );
            }
        );
    }

    if (botaoSobre) {
        botaoSobre.addEventListener(
            'click',
            function () {
                mostrarMensagem(
                    'YNEVA+ Beta 0.1.0 — 'YNEVA Beta 0.1.0 — Ferramenta desenvolvida para facilitar o trabalho por meio da tecnologia, de forma intuitiva e eficiente.'
                );
            }
        );
    }
}

function mostrarMensagem(texto) {
    const mensagem =
        document.getElementById('mensagemPopup');

    if (!mensagem) {
        return;
    }

    mensagem.textContent = texto;
    mensagem.hidden = false;
}

function formatarData(dataEmMilissegundos) {
    if (!dataEmMilissegundos) {
        return 'data não disponível';
    }

    return new Date(
        dataEmMilissegundos
    ).toLocaleString('pt-BR');
}