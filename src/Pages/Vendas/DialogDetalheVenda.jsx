import {
    Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    Stack, TextField, Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import api from "../../services/api";

export default function DialogDetalheVenda(props) {
    const clientes = props.clientes || []
    const produtos = props.produtos || []
    const [produtosDetalhe, setProdutosDetalhe] = useState([])
    const [erroProdutos, setErroProdutos] = useState(null)

    useEffect(() => {
        const venda = props.dialogPreenchido

        if (!venda?.produtos?.length) {
            setProdutosDetalhe([])
            setErroProdutos(null)
            return
        }

        let ativo = true
        const produtosNaoCarregados = venda.produtos.filter(item =>
            !produtos.some(produto =>
                String(produto.id) === String(item.idProduto)
            )
        )

        async function carregarProdutos() {
            try {
                const produtosEncontrados = await Promise.all(
                    produtosNaoCarregados.map(async item => {
                        const retorno = await api.get(`/produtos/${item.idProduto}`)
                        return retorno.data
                    })
                )

                if (ativo) {
                    setProdutosDetalhe(produtosEncontrados)
                    setErroProdutos(null)
                }
            } catch {
                if (ativo) {
                    setErroProdutos("Não foi possível carregar os preços de todos os produtos.")
                }
            }
        }

        carregarProdutos()

        return () => {
            ativo = false
        }
    }, [props.dialogPreenchido, produtos])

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

    function buscarProdutoDados(itemVenda) {
        return [...produtos, ...produtosDetalhe].find(produto =>
            String(produto.id) === String(itemVenda.idProduto)
        )
    }

    const dataVenda = props.dialogPreenchido.data &&
        dayjs(props.dialogPreenchido.data).isValid()
        ? dayjs(props.dialogPreenchido.data).format("DD/MM/YYYY HH:mm")
        : "Não informada";

    const cliente = clientes.find(item =>
        String(item.id) === String(props.dialogPreenchido.idCliente)
    )

    const produtosDaVenda = props.dialogPreenchido.produtos || []
    const totalDetalhe = produtosDaVenda.reduce((total, item) => {
        const produto = buscarProdutoDados(item)
        const subtotal = calcularSubtotal(produto?.valor, item.quantidade)
        return total + (subtotal || 0)
    }, 0)
    const precosDetalheDisponiveis = produtosDaVenda.every(item => {
        const produto = buscarProdutoDados(item)
        return calcularSubtotal(produto?.valor, item.quantidade) !== null
    })

    function buscarProduto(produto) {
        const item = buscarProdutoDados(produto)

        return item
            ? `${item.nome} (${item.id})`
            : produto.idProduto || "Não informado"
    }

    return (
        <Dialog open={props.open} fullWidth maxWidth="sm" onClose={props.onFechar}>
            <DialogTitle align="center">
                Detalhes da venda
            </DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    <TextField
                        label="ID da venda"
                        value={props.dialogPreenchido.id || "Não informado"}
                        fullWidth
                        disabled
                    />
                    <TextField
                        label="Cliente"
                        value={cliente
                            ? `${cliente.nome} (${cliente.id})`
                            : props.dialogPreenchido.idCliente || "Não informado"}
                        fullWidth
                        disabled
                    />
                    <TextField
                        label="Data da venda"
                        value={dataVenda}
                        fullWidth
                        disabled
                    />
                    {erroProdutos &&
                        <Alert severity="error">{erroProdutos}</Alert>}
                    <Typography variant="h6">Produtos</Typography>
                    {props.dialogPreenchido.produtos?.length
                        ? produtosDaVenda.map((produto, index) => {
                            const produtoDados = buscarProdutoDados(produto)
                            const subtotal = calcularSubtotal(
                                produtoDados?.valor,
                                produto.quantidade
                            )

                            return (
                                <Stack key={`${produto.idProduto}-${index}`} spacing={1}>
                                    <TextField
                                        label="Produto"
                                        value={buscarProduto(produto)}
                                        fullWidth
                                        disabled
                                    />
                                    <Stack direction="row" spacing={2}>
                                        <TextField
                                            label="Quantidade"
                                            value={produto.quantidade}
                                            fullWidth
                                            disabled
                                        />
                                        <TextField
                                            label="Valor unitário"
                                            value={mostrarValor(produtoDados?.valor)}
                                            fullWidth
                                            disabled
                                        />
                                        <TextField
                                            label="Subtotal"
                                            value={mostrarValor(subtotal)}
                                            fullWidth
                                            disabled
                                        />
                                    </Stack>
                                </Stack>
                            )
                        })
                        : <Typography>Nenhum produto informado.</Typography>}
                    <TextField
                        label="Total da venda"
                        value={precosDetalheDisponiveis
                            ? mostrarValor(totalDetalhe)
                            : "Preço indisponível"}
                        fullWidth
                        disabled
                    />
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button variant="contained" onClick={props.onFechar}>
                    Fechar
                </Button>
            </DialogActions>
        </Dialog>
    );
}