import { Box, Button, Paper, Typography } from "@mui/material";
import { useNavigate, Link } from "react-router";
import './style.css';
export default function Home() {
    const navegador = useNavigate()
    const paginas = [
        {rotulo:"Produtos", caminho:"/produtos"},
        {rotulo:"Vendas", caminho:"/vendas"},
        {rotulo:"Cliente", caminho:"/cliente"}
    ]
    return <>
    <Paper>
        <Typography sx={{ p: 1, mt: 1 }} align="center" variant="h4">Home do sistema de Vendas</Typography>
        <Box sx={{ display: "flex", flexGrow: 0.7, justifyContent: "space-around", padding:1.2 , gap:2 }}>
            {paginas.map(pagina=>
            <Button className="Button" key={pagina.caminho} to={pagina.caminho} component={Link} sx={{color: "blue", textTransform: "uppercase" }}>
                {pagina.rotulo}
            </Button>)}
        </Box>
    </Paper>
    </>
}