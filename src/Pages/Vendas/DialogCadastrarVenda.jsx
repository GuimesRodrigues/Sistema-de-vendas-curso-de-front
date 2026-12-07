import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import { useState } from "react";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import DialogProduto from "./DialogProduto";
import DialogCliente from "./DialogCliente";

dayjs.extend(customParseFormat);

export default function DialogCadastrarVenda(props) {
    const produtos = props.produtos || []
    const [erro, setErro] = useState(null)
    const [itens, setItens] = useState([])
    const [dialogProdutos, setDialogProdutos] = useState(false)
    const [dialogClientes, setDialogClientes] = useState(false)
    const [clienteSelecionado, setClienteSelecionado] = useState(null)

    function selecionarProduto(produto) {
        setItens([
            ...itens,
            {
                idProduto: produto.id,
                nomeProduto: produto.nome,
                valorProduto: produto.valor,
                estoqueDisponivel: Number(produto.estoque),
                quantidade: 1
            }
        ])
    }

    function alterarProduto(index, campo, valor) {
        setItens(itens.map((item, itemIndex) =>
            itemIndex === index
                ? { ...item, [campo]: valor }
                : item
        ))
    }

    function removerProduto(index) {
        setItens(itens.filter((item, itemIndex) => itemIndex !== index))
    }

    function mostrarValor(valor) {
        if (valor == null || !Number.isFinite(Number(valor))) {
            return "Preço indisponível"
        }

        return Number(valor).toLocaleString("pt-BR", {
            maximumFractionDigits: 2
        })
    }

    function calcularSubtotal(valor, quantidade) {
        if (
            valor == null ||
            !Number.isFinite(Number(valor)) ||
            !Number.isFinite(Number(quantidade))
        ) {
            return null
        }

        return Number(valor) * Number(quantidade)
    }

    const totalCadastro = itens.reduce((total, item) =>
        total + (calcularSubtotal(item.valorProduto, item.quantidade) || 0), 0
    )
    const precosCadastroDisponiveis = itens.every(item =>
        calcularSubtotal(item.valorProduto, item.quantidade) !== null
    )

    function enviar(formdata) {
        const textoData = formdata.get("data")
        const textoHorario = formdata.get("horario")

        if (!textoData) {
            setErro(<Alert severity="error">Informe a data da venda.</Alert>)
            return
        }

        if (!textoHorario) {
            setErro(<Alert severity="error">Informe o horário da venda.</Alert>)
            return
        }

        const dataInformada = dayjs(
            `${textoData} ${textoHorario}`,
            "DD/MM/YYYY HH:mm",
            true
        )

        if (!dataInformada.isValid()) {
            setErro(<Alert severity="error">Informe uma data e horário válidos.</Alert>)
            return
        }

        const venda = {
            idCliente: formdata.get("idCliente"),
            produtos: itens.map(item => ({
                idProduto: item.idProduto,
                quantidade: Number(item.quantidade)
            })),
            data: dataInformada.toISOString()
        }

        if (!venda.idCliente) {
            setErro(<Alert severity="error">Selecione um cliente.</Alert>)
            return
        }

        if (!itens.length) {
            setErro(<Alert severity="error">Adicione pelo menos um produto.</Alert>)
            return
        }

        if (itens.some(item => !item.idProduto)) {
            setErro(<Alert severity="error">Selecione todos os produtos.</Alert>)
            return
        }

        if (itens.some(item => Number(item.quantidade) < 1)) {
            setErro(<Alert severity="error">A quantidade deve ser maior que zero.</Alert>)
            return
        }

        const quantidadesPorProduto = new Map()
        for (const item of itens) {
            const idProduto = String(item.idProduto)
            quantidadesPorProduto.set(
                idProduto,
                (quantidadesPorProduto.get(idProduto) || 0) + Number(item.quantidade)
            )
        }

        const estoqueIndisponivel = itens.find(item =>
            !Number.isFinite(item.estoqueDisponivel)
        )
        if (estoqueIndisponivel) {
            setErro(
                <Alert severity="error">
                    Não foi possível verificar o estoque de {estoqueIndisponivel.nomeProduto}.
                </Alert>
            )
            return
        }

        const produtoSemEstoque = itens.find(item =>
            quantidadesPorProduto.get(String(item.idProduto)) > item.estoqueDisponivel
        )
        if (produtoSemEstoque) {
            setErro(
                <Alert severity="error">
                    Estoque insuficiente para {produtoSemEstoque.nomeProduto}.
                    Disponível: {produtoSemEstoque.estoqueDisponivel}.
                    Solicitado: {quantidadesPorProduto.get(String(produtoSemEstoque.idProduto))}.
                </Alert>
            )
            return
        }

        setErro(null)
        props.onEnviar(venda)
    }

    return (
        <>
            <Dialog open={props.open} fullWidth maxWidth="sm" onClose={props.onFechar}>
                <form action={enviar}>
                    <DialogTitle align="center">Cadastro de Venda</DialogTitle>
                    <DialogContent>
                        {erro}
                        <Stack spacing={2} sx={{ mt: 2 }}>
                            <Stack direction="row" spacing={2}>
                                <TextField label="Data" name="data" placeholder="DD/MM/AAAA" required fullWidth />
                                <TextField label="Horário" name="horario" placeholder="HH:mm" required fullWidth />
                            </Stack>
                            <input
                                type="hidden"
                                name="idCliente"
                                value={clienteSelecionado?.id || ""}
                            />
                            <Stack direction="row" spacing={2}>
                                <TextField
                                    label="Cliente"
                                    value={clienteSelecionado
                                        ? `${clienteSelecionado.nome} (${clienteSelecionado.id})`
                                        : ""}
                                    fullWidth
                                    disabled
                                />
                                <Button
                                    variant="outlined"
                                    type="button"
                                    onClick={() => setDialogClientes(true)}
                                >
                                    Selecionar cliente
                                </Button>
                            </Stack>

                            <Typography variant="h6">Produtos</Typography>

                            {itens.map((item, index) => (
                                <Stack key={index} spacing={1}>
                                    <Stack direction="row" spacing={2}>
                                        <TextField
                                            label="Produto"
                                            value={produtos.find(produto =>
                                                String(produto.id) === String(item.idProduto)
                                            )?.nome || item.nomeProduto}
                                            fullWidth
                                            disabled
                                        />
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            type="button"
                                            onClick={() => removerProduto(index)}
                                        >
                                            Remover
                                        </Button>
                                    </Stack>
                                    <Stack direction="row" spacing={2}>
                                        <TextField
                                            label="Quantidade"
                                            type="number"
                                            value={item.quantidade}
                                            onChange={event =>
                                                alterarProduto(index, "quantidade", event.target.value)
                                            }
                                            fullWidth
                                            inputProps={{ min: 1 }}
                                        />
                                        <TextField
                                            label="Valor unitário"
                                            value={mostrarValor(item.valorProduto)}
                                            fullWidth
                                            disabled
                                        />
                                        <TextField
                                            label="Subtotal"
                                            value={mostrarValor(calcularSubtotal(
                                                item.valorProduto,
                                                item.quantidade
                                            ))}
                                            fullWidth
                                            disabled
                                        />
                                    </Stack>
                                </Stack>
                            ))}

                            <TextField
                                label="Total da venda"
                                value={precosCadastroDisponiveis
                                    ? mostrarValor(totalCadastro)
                                    : "Preço indisponível"}
                                fullWidth
                                disabled
                            />

                            <Button
                                variant="outlined"
                                type="button"
                                onClick={() => setDialogProdutos(true)}
                                disabled={!produtos.length}
                            >
                                Adicionar produto
                            </Button>
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button
                            variant="contained"
                            color="warning"
                            type="button"
                            onClick={props.onFechar}
                        >
                            Cancelar
                        </Button>
                        <Button variant="contained" color="primary" type="submit">
                            Cadastrar
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
            <DialogProduto
                open={dialogProdutos}
                produtos={produtos}
                onFechar={() => setDialogProdutos(false)}
                onSelecionar={selecionarProduto}
            />
            <DialogCliente
                open={dialogClientes}
                onFechar={() => setDialogClientes(false)}
                onSelecionar={setClienteSelecionado}
            />
        </>
    )
}
