import { Alert, AppBar, Box, Button, IconButton, Menu as MenuMT, MenuItem, Toolbar, Typography } from "@mui/material";
import Venda from '@mui/icons-material/Storefront';
import { useNavigate, Link } from "react-router";
import { useState } from "react";
import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import api from "../../services/api";

export default function Menu(props){
    const navegador = useNavigate()
    const [ancoraPerfil, setAncoraPerfil] = useState(null)
    const [erroLogout, setErroLogout] = useState("")

    if (!props.usuario) return null

    const paginas = [
        {rotulo:"Produtos", caminho:"/produtos"},
        {rotulo:"Vendas", caminho:"/vendas"},
        {rotulo:"Cliente", caminho:"/cliente"}
    ]

    async function logout(){
        try {
            await api.post("/auth/logout")
            setAncoraPerfil(null)
            navegador("/login")
        } catch (error) {
            setErroLogout(error.response?.data?.mensagem || "Nao foi possivel encerrar a sessao.")
        }
    }

    return <>
        <AppBar position="static">
            <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                <Toolbar sx={{ width: "100%" }}>
                    <IconButton onClick={() => navegador("/home")} >
                        <Venda fontSize="large"/>
                    </IconButton>
                    <Typography sx={{ml:2}} variant="h4" >Sistema de vendas</Typography>
                    <Box sx={{ display: "flex", flexGrow: 0.7, justifyContent: "space-around", padding:1.2 , gap:2 }}>
                        {paginas.map(pagina=>
                            <Button
                            key={pagina.caminho}
                            to={pagina.caminho}
                            component={Link}
                            sx={{color: "white", textTransform: "none" }}>
                                <Typography variant="h4">
                                    {pagina.rotulo}
                                </Typography>
                            </Button> 
                        )}
                    </Box>
                    <IconButton
                        onClick={(evento) => setAncoraPerfil(evento.currentTarget)}
                        size="large"
                        sx={{ ml: "auto" }}>
                        <AccountCircleOutlined color="secondary" fontSize="large" />
                    </IconButton>
                    <MenuMT
                        anchorEl={ancoraPerfil}
                        open={Boolean(ancoraPerfil)}
                        onClose={() => setAncoraPerfil(null)}>
                        <MenuItem>{props.usuario.username || props.usuario}</MenuItem>
                        <MenuItem onClick={logout}>Logout</MenuItem>
                    </MenuMT>
                </Toolbar>
            </Box>
        </AppBar>
        {erroLogout && <Alert severity="error">{erroLogout}</Alert>}
    </>
}