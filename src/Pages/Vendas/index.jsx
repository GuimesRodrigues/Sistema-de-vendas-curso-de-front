import { Button, Paper, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../services/api";
import TabelaVendas from "./TabelaVendas";
import DialogDetalheVenda from "./DialogDetalheVenda";
import DialogCadastrarVenda from "./DialogCadastrarVenda";
export default function Vendas(){
    const [vendas,setVendas] = useState([])
    const [paginacao, setPaginacao] = useState({pagina:1,totalPagina:1})
    const [vendaSelecionada, setVendaSelecionada] = useState(null)
    const [dialogCadastro, setDialogCadastro] = useState(false)
    const [dialogDetalhes, setDialogDetalhes] = useState(false)
    const [clientes, setClientes] = useState([])
    const [produtos, setProdutos] = useState([])

    async function buscarClientes() {
        let params = {_page:paginacao.pagina, _per_page:10}
        let retorno = await api.get("/clientes", { params: params })
        setClientes(retorno.data.data)
        setPaginacao({
            pagina: paginacao.pagina,
            totalPagina: retorno.data.pages
            
        })
    }

    async function buscarProdutos() {
        let params = {_page:paginacao.pagina, _per_page:10}
        let retorno = await api.get("/produtos", { params: params })
        setProdutos(retorno.data.data)
        setPaginacao({
            pagina: paginacao.pagina,
            totalPagina: retorno.data.pages
            
        })
    }

    useEffect(() => {
        buscarClientes()
        buscarProdutos()
    }, [])
    
    async function buscarVendas() {
        let params = {_page:paginacao.pagina, _per_page:10}
        let retorno = await api.get('/vendas',{params:params})
        setVendas(retorno.data.data)
        setPaginacao({
            pagina: paginacao.pagina,
            totalPagina: retorno.data.pages
            
        })
       
    }
    useEffect(()=>{buscarVendas()},[paginacao.pagina])
    
    async function abrirDetalhes(id){
        const retorno= await api.get(`/vendas/${id}`)
        setVendaSelecionada(retorno.data)
        setDialogDetalhes(true)
    }

    async function diminuirEstoque(venda){
        for (let i = 0; i < venda.produtos.length; i++) {
            const item = venda.produtos[i]

            const resposta = await api.get(`/produtos/${item.idProduto}`)
            const produto = resposta.data

            
            await api.put(`/produtos/${item.idProduto}`, {...produto,
                estoque: produto.estoque - item.quantidade
            })
            
        } 
    }

    async function enviar(venda) {
        await api.post("/vendas", venda)
        diminuirEstoque(venda)
        setDialogCadastro(false)
        buscarVendas()
    }

    
    return<>
    <Paper sx={{ p: 1, mt: 1}}>
        <Typography sx={{ p: 1, mt: 1 }} align="center" variant="h4">Gestão de Vendas</Typography>
        <br/>
        {dialogDetalhes &&
                        <DialogDetalheVenda
                            open={dialogDetalhes}
                            dialogPreenchido={vendaSelecionada}
                            clientes={clientes}
                            produtos={produtos}
                            onFechar={() => {
                                setDialogDetalhes(false)
                                setVendaSelecionada(null)
                            }}
                        />
                    }
        <DialogCadastrarVenda
            open={dialogCadastro}
            produtos={produtos}
            onEnviar={enviar}
            onFechar={() => setDialogCadastro(false)}
        />
        <Button 
        variant="contained"
        color="primary"
        onClick={() => setDialogCadastro(true)}>

            Registrar nova venda

        </Button>
        <TabelaVendas
            vendas={vendas}
            clientes={clientes}
            produtos={produtos}
            paginacao={paginacao}
            onAbrirDetalhes={abrirDetalhes}
            onMudarPagina={novaPagina =>
                setPaginacao({ ...paginacao, pagina: novaPagina })}
        />
    </Paper>
    </>
}